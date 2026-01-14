/**
 * 圖片上傳 API 路由
 * 將圖片上傳到 S3 並返回公開 URL
 */

import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { storagePut } from './storage';

/**
 * 上傳圖片到 S3
 */
const uploadImage = publicProcedure
  .input(
    z.object({
      imageUrl: z.string(), // 本地圖片 URL 或 base64 數據
      filename: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      console.log('📤 開始上傳圖片到 S3...');

      // 獲取圖片數據
      let imageBuffer: Buffer;
      let contentType = 'image/png';

      if (input.imageUrl.startsWith('data:')) {
        // Base64 數據
        const matches = input.imageUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (!matches) {
          throw new Error('無效的 base64 數據');
        }
        contentType = matches[1] || 'image/png';
        imageBuffer = Buffer.from(matches[2] || '', 'base64');
      } else if (input.imageUrl.startsWith('http://') || input.imageUrl.startsWith('https://')) {
        // 遠程 URL
        const response = await fetch(input.imageUrl);
        if (!response.ok) {
          throw new Error(`無法獲取圖片: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        imageBuffer = Buffer.from(arrayBuffer);
        contentType = response.headers.get('content-type') || 'image/png';
      } else {
        throw new Error('不支援的圖片 URL 格式');
      }

      // 生成文件名
      const timestamp = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      const filename = input.filename || `instagram-post-${timestamp}-${randomSuffix}.png`;
      const fileKey = `healoop-instagram/${filename}`;

      // 上傳到 S3
      console.log(`📦 上傳圖片: ${fileKey}`);
      const { url } = await storagePut(fileKey, imageBuffer, contentType);

      console.log(`✅ 圖片已上傳: ${url}`);

      return {
        url,
        fileKey,
      };
    } catch (error) {
      console.error('Upload image error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error instanceof Error ? error.message : '圖片上傳失敗',
      });
    }
  });

/**
 * 上傳路由
 */
export const uploadRouter = router({
  uploadImage,
});
