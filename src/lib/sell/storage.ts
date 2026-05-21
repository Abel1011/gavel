import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type Stripe from "stripe";
import { demoAuctions } from "@/data/auctions";
import {
  buildSellerAuctionId,
  getSellerAuctionImageFromSources,
  getSellerDisplayName,
  normalizeAuctionCategory,
} from "@/lib/auctions/shared";
import { getSellPlan, type SellPlanId } from "@/lib/sell/plans";
import type { AuctionItem, AuctionStatus, StoryAssetStatus } from "@/lib/types";

const DATABASE_PATH = join(process.cwd(), "data", "gavel.sqlite");
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const SCHEMA_VERSION = 4;

type CheckoutRow = {
  session_id: string;
  payment_status: string;
  plan_id: SellPlanId;
  plan_name: string;
  amount: number;
  currency: string;
  seller_id: string | null;
  customer_email: string | null;
  item_title: string | null;
  category: string | null;
  starting_price: number | null;
  product_description: string | null;
  product_story: string | null;
  image_names: string | null;
  seller_display_name: string | null;
  cover_image_url: string | null;
  auction_id: string | null;
  details_completed: number;
  created_at: string;
  updated_at: string;
  payment_completed_at: string | null;
  details_completed_at: string | null;
  estimated_sale_at: string | null;
  story_asset_status: StoryAssetStatus | null;
  story_asset_error: string | null;
  story_script: string | null;
  story_emotions: string | null;
  voice_design_prompt: string | null;
  voice_id: string | null;
  voice_name: string | null;
  audio_story_url: string | null;
  assets_generated_at: string | null;
};

type AuctionRow = {
  id: string;
  source_type: string;
  source_key: string;
  title: string;
  description: string;
  story: string;
  image_url: string;
  seller_name: string;
  seller_avatar: string;
  seller_email: string | null;
  category: string;
  starting_price: number;
  current_bid: number;
  bid_count: number;
  start_time: string;
  end_time: string;
  payment_amount: number | null;
  payment_currency: string | null;
  plan_id: SellPlanId | null;
  plan_name: string | null;
  success_fee_percentage: number | null;
  estimated_sale_at: string | null;
  details_completed_at: string | null;
  story_asset_status: StoryAssetStatus | null;
  story_asset_error: string | null;
  story_script: string | null;
  story_emotions: string | null;
  voice_design_prompt: string | null;
  voice_id: string | null;
  voice_name: string | null;
  audio_story_url: string | null;
  assets_generated_at: string | null;
  created_at: string;
  updated_at: string;
};

type TableInfoRow = {
  name: string;
};

type AuctionIdRow = {
  id: string;
};

type GlobalWithDatabase = typeof globalThis & {
  __gavelDatabase?: DatabaseSync;
  __gavelSchemaVersion?: number;
};

export interface SellerCheckoutRecord {
  sessionId: string;
  paymentStatus: string;
  planId: SellPlanId;
  planName: string;
  amount: number;
  currency: string;
  sellerId: string | null;
  customerEmail: string | null;
  itemTitle: string | null;
  category: string | null;
  startingPrice: number | null;
  productDescription: string | null;
  productStory: string | null;
  imageNames: string[];
  sellerDisplayName: string | null;
  coverImageUrl: string | null;
  auctionId: string | null;
  detailsCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  paymentCompletedAt: string | null;
  detailsCompletedAt: string | null;
  estimatedSaleAt: string | null;
  storyAssetStatus: StoryAssetStatus | null;
  storyAssetError: string | null;
  storyScript: string | null;
  storyEmotions: string[];
  voiceDesignPrompt: string | null;
  voiceId: string | null;
  voiceName: string | null;
  audioStoryUrl: string | null;
  assetsGeneratedAt: string | null;
}

interface PersistCheckoutInput {
  sessionId: string;
  paymentStatus: string;
  planId: SellPlanId;
  planName: string;
  amount: number;
  currency: string;
  sellerId?: string | null;
  customerEmail?: string | null;
}

export interface SaveListingDetailsInput {
  sessionId: string;
  itemTitle: string;
  category?: string | null;
  startingPrice?: number | null;
  productDescription: string;
  productStory: string;
  sellerDisplayName?: string | null;
  coverImageUrl?: string | null;
  imageNames?: string[];
}

interface AuctionUpsertInput {
  id: string;
  sourceType: "seed" | "seller";
  sourceKey: string;
  title: string;
  description: string;
  story: string;
  imageUrl: string;
  sellerName: string;
  sellerAvatar: string;
  sellerEmail?: string | null;
  category: string;
  startingPrice: number;
  currentBid: number;
  bidCount: number;
  startTime: string;
  endTime: string;
  paymentAmount?: number | null;
  paymentCurrency?: string | null;
  planId?: SellPlanId | null;
  planName?: string | null;
  successFeePercentage?: number | null;
  estimatedSaleAt?: string | null;
  detailsCompletedAt?: string | null;
  storyAssetStatus?: StoryAssetStatus | null;
  storyAssetError?: string | null;
  storyScript?: string | null;
  storyEmotions?: string[];
  voiceDesignPrompt?: string | null;
  voiceId?: string | null;
  voiceName?: string | null;
  audioStoryUrl?: string | null;
  assetsGeneratedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface GeneratedStoryAssetsInput {
  sessionId: string;
  storyScript: string;
  storyEmotions: string[];
  voiceDesignPrompt: string;
  voiceId: string;
  voiceName: string;
  audioStoryUrl: string;
  assetsGeneratedAt?: string;
}

function ensureSchema(database: DatabaseSync) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS seller_checkouts (
      session_id TEXT PRIMARY KEY,
      payment_status TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      seller_id TEXT,
      customer_email TEXT,
      item_title TEXT,
      category TEXT,
      starting_price REAL,
      product_description TEXT,
      product_story TEXT,
      image_names TEXT,
      seller_display_name TEXT,
      cover_image_url TEXT,
      auction_id TEXT,
      details_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      payment_completed_at TEXT,
      details_completed_at TEXT,
      estimated_sale_at TEXT,
      story_asset_status TEXT,
      story_asset_error TEXT,
      story_script TEXT,
      story_emotions TEXT,
      voice_design_prompt TEXT,
      voice_id TEXT,
      voice_name TEXT,
      audio_story_url TEXT,
      assets_generated_at TEXT
    )
  `);

  const columns = database
    .prepare("PRAGMA table_info(seller_checkouts)")
    .all() as TableInfoRow[];

  const sellerCheckoutMigrations = [
    {
      name: "estimated_sale_at",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN estimated_sale_at TEXT",
    },
    {
      name: "seller_display_name",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN seller_display_name TEXT",
    },
    {
      name: "cover_image_url",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN cover_image_url TEXT",
    },
    {
      name: "auction_id",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN auction_id TEXT",
    },
    {
      name: "story_asset_status",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN story_asset_status TEXT",
    },
    {
      name: "story_asset_error",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN story_asset_error TEXT",
    },
    {
      name: "story_script",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN story_script TEXT",
    },
    {
      name: "story_emotions",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN story_emotions TEXT",
    },
    {
      name: "voice_design_prompt",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN voice_design_prompt TEXT",
    },
    {
      name: "voice_id",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN voice_id TEXT",
    },
    {
      name: "voice_name",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN voice_name TEXT",
    },
    {
      name: "audio_story_url",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN audio_story_url TEXT",
    },
    {
      name: "assets_generated_at",
      sql: "ALTER TABLE seller_checkouts ADD COLUMN assets_generated_at TEXT",
    },
  ];

  for (const migration of sellerCheckoutMigrations) {
    if (!columns.some((column) => column.name === migration.name)) {
      database.exec(migration.sql);
    }
  }

  database.exec(`
    CREATE TABLE IF NOT EXISTS auctions (
      id TEXT PRIMARY KEY,
      source_type TEXT NOT NULL,
      source_key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      story TEXT NOT NULL,
      image_url TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      seller_avatar TEXT NOT NULL,
      seller_email TEXT,
      category TEXT NOT NULL,
      starting_price REAL NOT NULL,
      current_bid REAL NOT NULL,
      bid_count INTEGER NOT NULL DEFAULT 0,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      payment_amount INTEGER,
      payment_currency TEXT,
      plan_id TEXT,
      plan_name TEXT,
      success_fee_percentage REAL,
      estimated_sale_at TEXT,
      details_completed_at TEXT,
      story_asset_status TEXT,
      story_asset_error TEXT,
      story_script TEXT,
      story_emotions TEXT,
      voice_design_prompt TEXT,
      voice_id TEXT,
      voice_name TEXT,
      audio_story_url TEXT,
      assets_generated_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  const auctionColumns = database
    .prepare("PRAGMA table_info(auctions)")
    .all() as TableInfoRow[];

  const auctionMigrations = [
    {
      name: "story_asset_status",
      sql: "ALTER TABLE auctions ADD COLUMN story_asset_status TEXT",
    },
    {
      name: "story_asset_error",
      sql: "ALTER TABLE auctions ADD COLUMN story_asset_error TEXT",
    },
    {
      name: "story_script",
      sql: "ALTER TABLE auctions ADD COLUMN story_script TEXT",
    },
    {
      name: "story_emotions",
      sql: "ALTER TABLE auctions ADD COLUMN story_emotions TEXT",
    },
    {
      name: "voice_design_prompt",
      sql: "ALTER TABLE auctions ADD COLUMN voice_design_prompt TEXT",
    },
    {
      name: "voice_id",
      sql: "ALTER TABLE auctions ADD COLUMN voice_id TEXT",
    },
    {
      name: "voice_name",
      sql: "ALTER TABLE auctions ADD COLUMN voice_name TEXT",
    },
    {
      name: "audio_story_url",
      sql: "ALTER TABLE auctions ADD COLUMN audio_story_url TEXT",
    },
    {
      name: "assets_generated_at",
      sql: "ALTER TABLE auctions ADD COLUMN assets_generated_at TEXT",
    },
  ];

  for (const migration of auctionMigrations) {
    if (!auctionColumns.some((column) => column.name === migration.name)) {
      database.exec(migration.sql);
    }
  }
  database.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_auctions_source_key ON auctions(source_key)"
  );

  seedDemoAuctionRows(database);
  backfillPublishedSellerAuctions(database);
}

function addDays(baseDate: Date, days: number) {
  const nextDate = new Date(baseDate);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate.toISOString();
}

function parseStoredStringArray(value: string | null) {
  if (!value) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(value);
    return Array.isArray(parsedValue)
      ? parsedValue.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function parseImageNames(value: string | null) {
  return parseStoredStringArray(value);
}

function inferAuctionStatus(startTime: Date, endTime: Date): AuctionStatus {
  const now = Date.now();

  if (now < startTime.getTime()) {
    return "upcoming";
  }

  if (now >= endTime.getTime()) {
    return "ended";
  }

  return "live";
}

function buildAuctionEndTime(record: SellerCheckoutRecord) {
  if (record.estimatedSaleAt) {
    return new Date(record.estimatedSaleAt);
  }

  const baseTime = new Date(
    record.detailsCompletedAt ?? record.paymentCompletedAt ?? record.createdAt
  );
  const estimatedSaleDays = getSellPlan(record.planId)?.estimatedSaleDays ?? 5;

  return new Date(baseTime.getTime() + estimatedSaleDays * DAY_MS);
}

function buildAuctionStartTime(record: SellerCheckoutRecord, endTime: Date) {
  const baseTime = new Date(
    record.detailsCompletedAt ?? record.paymentCompletedAt ?? record.createdAt
  );
  const startTime = new Date(baseTime.getTime() + 12 * HOUR_MS);
  const latestStart = new Date(endTime.getTime() - 2 * HOUR_MS);

  if (startTime.getTime() >= latestStart.getTime()) {
    return new Date(endTime.getTime() - HOUR_MS);
  }

  return startTime;
}

function buildDefaultStartingPrice(record: SellerCheckoutRecord) {
  const fallbackFromFee = Math.round((record.amount / 100) * 100);
  return Math.max(1000, fallbackFromFee);
}

function getDatabase() {
  const globalForDatabase = globalThis as GlobalWithDatabase;

  if (!globalForDatabase.__gavelDatabase) {
    mkdirSync(dirname(DATABASE_PATH), { recursive: true });
    globalForDatabase.__gavelDatabase = new DatabaseSync(DATABASE_PATH);
  }

  if (globalForDatabase.__gavelSchemaVersion !== SCHEMA_VERSION) {
    ensureSchema(globalForDatabase.__gavelDatabase);
    globalForDatabase.__gavelSchemaVersion = SCHEMA_VERSION;
  }

  return globalForDatabase.__gavelDatabase;
}

function mapCheckoutRow(row: CheckoutRow | undefined): SellerCheckoutRecord | null {
  if (!row) {
    return null;
  }

  if (typeof row.session_id !== "string" || !row.session_id.trim()) {
    return null;
  }

  return {
    sessionId: row.session_id,
    paymentStatus: row.payment_status,
    planId: row.plan_id,
    planName: row.plan_name,
    amount: row.amount,
    currency: row.currency,
    sellerId: row.seller_id,
    customerEmail: row.customer_email,
    itemTitle: row.item_title,
    category: row.category,
    startingPrice: row.starting_price,
    productDescription: row.product_description,
    productStory: row.product_story,
    imageNames: parseImageNames(row.image_names),
    sellerDisplayName: row.seller_display_name,
    coverImageUrl: row.cover_image_url,
    auctionId: row.auction_id,
    detailsCompleted: Boolean(row.details_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paymentCompletedAt: row.payment_completed_at,
    detailsCompletedAt: row.details_completed_at,
    estimatedSaleAt: row.estimated_sale_at,
    storyAssetStatus: row.story_asset_status,
    storyAssetError: row.story_asset_error,
    storyScript: row.story_script,
    storyEmotions: parseStoredStringArray(row.story_emotions),
    voiceDesignPrompt: row.voice_design_prompt,
    voiceId: row.voice_id,
    voiceName: row.voice_name,
    audioStoryUrl: row.audio_story_url,
    assetsGeneratedAt: row.assets_generated_at,
  };
}

function listPublishedSellerCheckoutsFromDatabase(database: DatabaseSync) {
  const rows = database
    .prepare(`
      SELECT
        session_id,
        payment_status,
        plan_id,
        plan_name,
        amount,
        currency,
        seller_id,
        customer_email,
        item_title,
        category,
        starting_price,
        product_description,
        product_story,
        image_names,
        seller_display_name,
        cover_image_url,
        auction_id,
        details_completed,
        created_at,
        updated_at,
        payment_completed_at,
        details_completed_at,
        estimated_sale_at,
        story_asset_status,
        story_asset_error,
        story_script,
        story_emotions,
        voice_design_prompt,
        voice_id,
        voice_name,
        audio_story_url,
        assets_generated_at
      FROM seller_checkouts
      WHERE payment_status = 'paid' AND details_completed = 1
      ORDER BY COALESCE(details_completed_at, payment_completed_at, created_at) DESC
    `)
    .all() as CheckoutRow[];

  return rows
    .map((row) => mapCheckoutRow(row))
    .filter((record): record is SellerCheckoutRecord => record !== null);
}

function mapAuctionRow(row: AuctionRow | undefined): AuctionItem | null {
  if (!row) {
    return null;
  }

  const startTime = new Date(row.start_time);
  const endTime = new Date(row.end_time);

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    story: row.story,
    imageUrl: row.image_url,
    seller: {
      name: row.seller_name,
      avatar: row.seller_avatar,
      email: row.seller_email,
    },
    startingPrice: row.starting_price,
    currentBid: Math.max(row.current_bid, row.starting_price),
    bidCount: row.bid_count,
    startTime,
    endTime,
    status: inferAuctionStatus(startTime, endTime),
    category: row.category,
    planId: row.plan_id,
    planName: row.plan_name,
    paymentAmount: row.payment_amount,
    paymentCurrency: row.payment_currency,
    successFeePercentage: row.success_fee_percentage,
    estimatedSaleAt: row.estimated_sale_at ? new Date(row.estimated_sale_at) : null,
    detailsCompletedAt: row.details_completed_at
      ? new Date(row.details_completed_at)
      : null,
    storyAssetStatus: row.story_asset_status,
    storyAssetError: row.story_asset_error,
    storyScript: row.story_script,
    storyEmotions: parseStoredStringArray(row.story_emotions),
    voiceDesignPrompt: row.voice_design_prompt,
    voiceId: row.voice_id,
    voiceName: row.voice_name,
    assetsGeneratedAt: row.assets_generated_at
      ? new Date(row.assets_generated_at)
      : null,
    audioStoryUrl: row.audio_story_url,
  };
}

function syncAuctionRecordForSession(
  database: DatabaseSync,
  sessionId: string
) {
  const record = getSellerCheckout(sessionId);

  if (!record || record.paymentStatus !== "paid" || !record.detailsCompleted) {
    return record;
  }

  const auctionId = upsertAuctionRecord(database, buildSellerAuctionInput(record));

  if (record.auctionId !== auctionId) {
    updateSellerCheckoutAuctionId(database, sessionId, auctionId);
    return getSellerCheckout(sessionId);
  }

  return record;
}

function updateSellerCheckoutAuctionId(
  database: DatabaseSync,
  sessionId: string,
  auctionId: string
) {
  database
    .prepare(`
      UPDATE seller_checkouts
      SET auction_id = ?, updated_at = ?
      WHERE session_id = ?
    `)
    .run(auctionId, new Date().toISOString(), sessionId);
}

function upsertAuctionRecord(
  database: DatabaseSync,
  input: AuctionUpsertInput
) {
  const existingAuction = database
    .prepare(`
      SELECT id
      FROM auctions
      WHERE source_key = ?
    `)
    .get(input.sourceKey) as AuctionIdRow | undefined;
  const auctionId = existingAuction?.id ?? input.id;
  const createdAt = input.createdAt ?? new Date().toISOString();
  const updatedAt = input.updatedAt ?? new Date().toISOString();

  database.prepare(`
    INSERT INTO auctions (
      id,
      source_type,
      source_key,
      title,
      description,
      story,
      image_url,
      seller_name,
      seller_avatar,
      seller_email,
      category,
      starting_price,
      current_bid,
      bid_count,
      start_time,
      end_time,
      payment_amount,
      payment_currency,
      plan_id,
      plan_name,
      success_fee_percentage,
      estimated_sale_at,
      details_completed_at,
      story_asset_status,
      story_asset_error,
      story_script,
      story_emotions,
      voice_design_prompt,
      voice_id,
      voice_name,
      audio_story_url,
      assets_generated_at,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source_key) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      story = excluded.story,
      image_url = excluded.image_url,
      seller_name = excluded.seller_name,
      seller_avatar = excluded.seller_avatar,
      seller_email = excluded.seller_email,
      category = excluded.category,
      starting_price = excluded.starting_price,
      current_bid = excluded.current_bid,
      bid_count = excluded.bid_count,
      start_time = excluded.start_time,
      end_time = excluded.end_time,
      payment_amount = excluded.payment_amount,
      payment_currency = excluded.payment_currency,
      plan_id = excluded.plan_id,
      plan_name = excluded.plan_name,
      success_fee_percentage = excluded.success_fee_percentage,
      estimated_sale_at = excluded.estimated_sale_at,
      details_completed_at = excluded.details_completed_at,
        story_asset_status = excluded.story_asset_status,
        story_asset_error = excluded.story_asset_error,
        story_script = excluded.story_script,
        story_emotions = excluded.story_emotions,
        voice_design_prompt = excluded.voice_design_prompt,
        voice_id = excluded.voice_id,
        voice_name = excluded.voice_name,
        audio_story_url = excluded.audio_story_url,
        assets_generated_at = excluded.assets_generated_at,
      updated_at = excluded.updated_at
  `).run(
    auctionId,
    input.sourceType,
    input.sourceKey,
    input.title,
    input.description,
    input.story,
    input.imageUrl,
    input.sellerName,
    input.sellerAvatar,
    input.sellerEmail ?? null,
    input.category,
    input.startingPrice,
    Math.max(input.currentBid, input.startingPrice),
    input.bidCount,
    input.startTime,
    input.endTime,
    input.paymentAmount ?? null,
    input.paymentCurrency ?? null,
    input.planId ?? null,
    input.planName ?? null,
    input.successFeePercentage ?? null,
    input.estimatedSaleAt ?? null,
    input.detailsCompletedAt ?? null,
    input.storyAssetStatus ?? null,
    input.storyAssetError ?? null,
    input.storyScript ?? null,
    JSON.stringify(input.storyEmotions ?? []),
    input.voiceDesignPrompt ?? null,
    input.voiceId ?? null,
    input.voiceName ?? null,
    input.audioStoryUrl ?? null,
    input.assetsGeneratedAt ?? null,
    createdAt,
    updatedAt
  );

  return auctionId;
}

function buildSellerAuctionInput(record: SellerCheckoutRecord): AuctionUpsertInput {
  const endTime = buildAuctionEndTime(record);
  const startTime = buildAuctionStartTime(record, endTime);
  const plan = getSellPlan(record.planId);
  const startingPrice =
    typeof record.startingPrice === "number" && record.startingPrice > 0
      ? record.startingPrice
      : buildDefaultStartingPrice(record);

  return {
    id: record.auctionId ?? buildSellerAuctionId(record.sessionId, record.itemTitle),
    sourceType: "seller",
    sourceKey: `seller:${record.sessionId}`,
    title: record.itemTitle || record.planName,
    description:
      record.productDescription ||
      "A newly submitted seller lot is being prepared for its narrated auction debut.",
    story:
      record.productStory ||
      record.productDescription ||
      "This seller-submitted piece is entering the Gavel auction lineup.",
    imageUrl: getSellerAuctionImageFromSources(
      record.category,
      record.coverImageUrl,
      record.imageNames
    ),
    sellerName: getSellerDisplayName(
      record.sellerDisplayName,
      record.customerEmail
    ),
    sellerAvatar: "/images/auction-atmosphere.png",
    sellerEmail: record.customerEmail,
    category: normalizeAuctionCategory(record.category),
    startingPrice,
    currentBid: startingPrice,
    bidCount: 0,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    paymentAmount: record.amount,
    paymentCurrency: record.currency,
    planId: record.planId,
    planName: record.planName,
    successFeePercentage: plan?.successFeePercentage ?? null,
    estimatedSaleAt: record.estimatedSaleAt,
    detailsCompletedAt: record.detailsCompletedAt,
    storyAssetStatus: record.storyAssetStatus,
    storyAssetError: record.storyAssetError,
    storyScript: record.storyScript,
    storyEmotions: record.storyEmotions,
    voiceDesignPrompt: record.voiceDesignPrompt,
    voiceId: record.voiceId,
    voiceName: record.voiceName,
    audioStoryUrl: record.audioStoryUrl,
    assetsGeneratedAt: record.assetsGeneratedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function seedDemoAuctionRows(database: DatabaseSync) {
  for (const auction of demoAuctions) {
    upsertAuctionRecord(database, {
      id: auction.id,
      sourceType: "seed",
      sourceKey: `seed:${auction.id}`,
      title: auction.title,
      description: auction.description,
      story: auction.story,
      imageUrl: auction.imageUrl,
      sellerName: auction.seller.name,
      sellerAvatar: auction.seller.avatar,
      category: auction.category,
      startingPrice: auction.startingPrice,
      currentBid: Math.max(auction.currentBid, auction.startingPrice),
      bidCount: auction.bidCount,
      startTime: auction.startTime.toISOString(),
      endTime: auction.endTime.toISOString(),
    });
  }
}

function backfillPublishedSellerAuctions(database: DatabaseSync) {
  for (const record of listPublishedSellerCheckoutsFromDatabase(database)) {
    const auctionId = upsertAuctionRecord(
      database,
      buildSellerAuctionInput(record)
    );

    if (record.auctionId !== auctionId) {
      updateSellerCheckoutAuctionId(database, record.sessionId, auctionId);
    }
  }
}

export function getSellerCheckout(sessionId: string) {
  const database = getDatabase();
  const row = database
    .prepare(`
      SELECT
        session_id,
        payment_status,
        plan_id,
        plan_name,
        amount,
        currency,
        seller_id,
        customer_email,
        item_title,
        category,
        starting_price,
        product_description,
        product_story,
        image_names,
        seller_display_name,
        cover_image_url,
        auction_id,
        details_completed,
        created_at,
        updated_at,
        payment_completed_at,
        details_completed_at,
        estimated_sale_at,
        story_asset_status,
        story_asset_error,
        story_script,
        story_emotions,
        voice_design_prompt,
        voice_id,
        voice_name,
        audio_story_url,
        assets_generated_at
      FROM seller_checkouts
      WHERE session_id = ?
    `)
    .get(sessionId) as CheckoutRow | undefined;

  return mapCheckoutRow(row);
}

export function listPublishedSellerCheckouts() {
  const database = getDatabase();
  return listPublishedSellerCheckoutsFromDatabase(database);
}

export function listAuctions() {
  const database = getDatabase();
  const rows = database
    .prepare(`
      SELECT
        id,
        source_type,
        source_key,
        title,
        description,
        story,
        image_url,
        seller_name,
        seller_avatar,
        seller_email,
        category,
        starting_price,
        current_bid,
        bid_count,
        start_time,
        end_time,
        payment_amount,
        payment_currency,
        plan_id,
        plan_name,
        success_fee_percentage,
        estimated_sale_at,
        details_completed_at,
        story_asset_status,
        story_asset_error,
        story_script,
        story_emotions,
        voice_design_prompt,
        voice_id,
        voice_name,
        audio_story_url,
        assets_generated_at,
        created_at,
        updated_at
      FROM auctions
    `)
    .all() as AuctionRow[];

  return rows
    .map((row) => mapAuctionRow(row))
    .filter((auction): auction is AuctionItem => auction !== null);
}

export function getAuctionRecord(id: string) {
  const database = getDatabase();
  const row = database
    .prepare(`
      SELECT
        id,
        source_type,
        source_key,
        title,
        description,
        story,
        image_url,
        seller_name,
        seller_avatar,
        seller_email,
        category,
        starting_price,
        current_bid,
        bid_count,
        start_time,
        end_time,
        payment_amount,
        payment_currency,
        plan_id,
        plan_name,
        success_fee_percentage,
        estimated_sale_at,
        details_completed_at,
        story_asset_status,
        story_asset_error,
        story_script,
        story_emotions,
        voice_design_prompt,
        voice_id,
        voice_name,
        audio_story_url,
        assets_generated_at,
        created_at,
        updated_at
      FROM auctions
      WHERE id = ?
    `)
    .get(id) as AuctionRow | undefined;

  return mapAuctionRow(row);
}

export function upsertSellerCheckout(input: PersistCheckoutInput) {
  const database = getDatabase();
  const timestamp = new Date().toISOString();

  database.prepare(`
    INSERT INTO seller_checkouts (
      session_id,
      payment_status,
      plan_id,
      plan_name,
      amount,
      currency,
      seller_id,
      customer_email,
      created_at,
      updated_at,
      payment_completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(session_id) DO UPDATE SET
      payment_status = excluded.payment_status,
      plan_id = excluded.plan_id,
      plan_name = excluded.plan_name,
      amount = excluded.amount,
      currency = excluded.currency,
      seller_id = excluded.seller_id,
      customer_email = excluded.customer_email,
      updated_at = excluded.updated_at,
      payment_completed_at = excluded.payment_completed_at
  `).run(
    input.sessionId,
    input.paymentStatus,
    input.planId,
    input.planName,
    input.amount,
    input.currency,
    input.sellerId ?? null,
    input.customerEmail ?? null,
    timestamp,
    timestamp,
    timestamp
  );

  return getSellerCheckout(input.sessionId);
}

export function persistCompletedCheckout(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") {
    return null;
  }

  const plan = getSellPlan(session.metadata?.plan);
  if (!plan) {
    return null;
  }

  return upsertSellerCheckout({
    sessionId: session.id,
    paymentStatus: session.payment_status,
    planId: plan.id,
    planName: plan.name,
    amount: session.amount_total ?? plan.price * 100,
    currency: session.currency ?? "usd",
    sellerId: session.metadata?.sellerId ?? null,
    customerEmail:
      session.customer_details?.email ?? session.customer_email ?? null,
  });
}

export function saveListingDetails(input: SaveListingDetailsInput) {
  const database = getDatabase();
  const timestamp = new Date().toISOString();
  const existingCheckout = getSellerCheckout(input.sessionId);
  const normalizedCategory = input.category?.trim() || null;
  const normalizedStartingPrice =
    typeof input.startingPrice === "number" && Number.isFinite(input.startingPrice)
      ? input.startingPrice
      : null;
  const normalizedSellerDisplayName = input.sellerDisplayName?.trim() || null;
  const normalizedCoverImageUrl = input.coverImageUrl?.trim() || null;
  const auctionId =
    existingCheckout?.auctionId ??
    buildSellerAuctionId(input.sessionId, input.itemTitle);
  const estimatedSaleAt = existingCheckout
    ? addDays(
        new Date(timestamp),
        getSellPlan(existingCheckout.planId)?.estimatedSaleDays ?? 5
      )
    : null;

  database.prepare(`
    UPDATE seller_checkouts
    SET
      item_title = ?,
      category = ?,
      starting_price = ?,
      product_description = ?,
      product_story = ?,
      image_names = ?,
      seller_display_name = ?,
      cover_image_url = ?,
      auction_id = ?,
      details_completed = 1,
      details_completed_at = ?,
      estimated_sale_at = ?,
      story_asset_status = ?,
      story_asset_error = NULL,
      story_script = NULL,
      story_emotions = NULL,
      voice_design_prompt = NULL,
      voice_id = NULL,
      voice_name = NULL,
      audio_story_url = NULL,
      assets_generated_at = NULL,
      updated_at = ?
    WHERE session_id = ?
  `).run(
    input.itemTitle.trim(),
    normalizedCategory,
    normalizedStartingPrice,
    input.productDescription.trim(),
    input.productStory.trim(),
    JSON.stringify(input.imageNames ?? []),
    normalizedSellerDisplayName,
    normalizedCoverImageUrl,
    auctionId,
    timestamp,
    estimatedSaleAt,
    "pending",
    timestamp,
    input.sessionId
  );

  const updatedCheckout = getSellerCheckout(input.sessionId);

  if (!updatedCheckout) {
    return null;
  }

  return syncAuctionRecordForSession(database, input.sessionId);
}

export function markStoryAssetsGenerating(sessionId: string) {
  const database = getDatabase();

  database.prepare(`
    UPDATE seller_checkouts
    SET
      story_asset_status = 'generating',
      story_asset_error = NULL,
      updated_at = ?
    WHERE session_id = ?
  `).run(new Date().toISOString(), sessionId);

  return syncAuctionRecordForSession(database, sessionId);
}

export function markStoryAssetsFailed(sessionId: string, errorMessage: string) {
  const database = getDatabase();

  database.prepare(`
    UPDATE seller_checkouts
    SET
      story_asset_status = 'error',
      story_asset_error = ?,
      updated_at = ?
    WHERE session_id = ?
  `).run(errorMessage, new Date().toISOString(), sessionId);

  return syncAuctionRecordForSession(database, sessionId);
}

export function saveGeneratedStoryAssets(input: GeneratedStoryAssetsInput) {
  const database = getDatabase();
  const timestamp = input.assetsGeneratedAt ?? new Date().toISOString();

  database.prepare(`
    UPDATE seller_checkouts
    SET
      story_asset_status = 'ready',
      story_asset_error = NULL,
      story_script = ?,
      story_emotions = ?,
      voice_design_prompt = ?,
      voice_id = ?,
      voice_name = ?,
      audio_story_url = ?,
      assets_generated_at = ?,
      updated_at = ?
    WHERE session_id = ?
  `).run(
    input.storyScript,
    JSON.stringify(input.storyEmotions),
    input.voiceDesignPrompt,
    input.voiceId,
    input.voiceName,
    input.audioStoryUrl,
    timestamp,
    timestamp,
    input.sessionId
  );

  return syncAuctionRecordForSession(database, input.sessionId);
}