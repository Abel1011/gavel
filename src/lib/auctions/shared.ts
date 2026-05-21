const CATEGORY_IMAGE_MAP: Record<string, string> = {
  watches: "/images/hero-rolex.png",
  jewelry: "/images/hero-rolex.png",
  art: "/images/hero-art.png",
  fashion: "/images/hero-art.png",
  vehicles: "/images/hero-ferrari.png",
  collectibles: "/images/hero-ferrari.png",
};

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

function toTitleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function getLocalAssetPath(value?: string | null) {
  const normalizedValue = value?.trim();

  if (!normalizedValue || !normalizedValue.startsWith("/")) {
    return null;
  }

  return normalizedValue;
}

export function buildSellerAuctionId(
  sessionId: string,
  itemTitle?: string | null
) {
  const slug = slugify(itemTitle?.trim() || "seller-lot");
  const compactSessionId = sessionId.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const suffix = compactSessionId.slice(-8) || compactSessionId;

  return `${slug}-${suffix}`;
}

export function getSellerAuctionImage(category?: string | null) {
  return getSellerAuctionImageFromSources(category);
}

export function getSellerAuctionImageFromSources(
  category?: string | null,
  coverImageUrl?: string | null,
  imageNames: string[] = []
) {
  const preferredImage =
    getLocalAssetPath(coverImageUrl) ??
    imageNames.map((imageName) => getLocalAssetPath(imageName)).find(Boolean) ??
    null;

  if (preferredImage) {
    return preferredImage;
  }

  const normalizedCategory = category?.trim().toLowerCase();

  if (!normalizedCategory) {
    return "/images/auction-atmosphere.png";
  }

  return CATEGORY_IMAGE_MAP[normalizedCategory] || "/images/auction-atmosphere.png";
}

export function getSellerDisplayName(
  displayName?: string | null,
  email?: string | null
) {
  const normalizedDisplayName = displayName?.trim();

  if (normalizedDisplayName) {
    return normalizedDisplayName;
  }

  if (!email) {
    return "Private Seller";
  }

  const localPart = email.split("@")[0]?.replace(/[._-]+/g, " ").trim();

  if (!localPart) {
    return "Private Seller";
  }

  return toTitleCase(localPart);
}

export function normalizeAuctionCategory(category?: string | null) {
  if (!category?.trim()) {
    return "Collectibles";
  }

  return toTitleCase(category.trim());
}