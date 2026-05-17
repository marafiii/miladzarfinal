export function toGalleryResponse(
  productId: string,
  items: {
    id: string; mediaId: string; sortOrder: number; isPrimary: boolean; createdAt: Date;
    media: {
      urlOriginal: string | null; urlThumbnail: string | null;
      urlMedium: string | null; urlLarge: string | null;
      altText: string | null; width: number | null; height: number | null; status: string;
    };
  }[],
) {
  return {
    productId,
    gallery: items.map((pi) => ({
      id:        pi.id,
      mediaId:   pi.mediaId,
      isPrimary: pi.isPrimary,
      sortOrder: pi.sortOrder,
      status:    pi.media.status,
      altText:   pi.media.altText,
      width:     pi.media.width,
      height:    pi.media.height,
      urls: {
        original:  pi.media.urlOriginal,
        thumbnail: pi.media.urlThumbnail,
        medium:    pi.media.urlMedium,
        large:     pi.media.urlLarge,
      },
    })),
  };
}
