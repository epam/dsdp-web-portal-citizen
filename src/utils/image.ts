import { CMS_UPLOADS_API_APPENDIX } from 'constants/baseUrl';

export function getPublicImageUrl(imageUrl?: string | null) {
  if (!imageUrl) {
    return '';
  }

  if (imageUrl.startsWith('http') || imageUrl.startsWith('data:')) {
    return imageUrl;
  }

  return `/${CMS_UPLOADS_API_APPENDIX}${imageUrl}`;
}
