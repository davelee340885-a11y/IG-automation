/**
 * 圖片上傳 API 路由
 * 使用 manus-upload-file 工具上傳圖片到 CDN
 */

import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

/**
 * 上傳圖片到 CDN（使用 manus-upload-file 工具）
 */
const uploadImage = publicProcedure
  .input(
    z.object({
      imageUrl: z.string(), // 圖片路徑（相對或絕對）
      filename: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      console.log('📤 開始上傳圖片到 CDN...');
      console.log('   圖片路徑:', input.imageUrl);

      // 處理圖片路徑
      let imagePath = input.imageUrl;

      // 如果是相對路徑（以 / 開頭但不是絕對路徑），轉換為絕對路徑
      if (imagePath.startsWith('/') && !imagePath.startsWith('/home/')) {
        // 前端 public 目錄的圖片
        imagePath = path.join(process.cwd(), 'client', 'public', imagePath);
      }

      // 檢查文件是否存在
      if (!fs.existsSync(imagePath)) {
        throw new Error(`圖片文件不存在: ${imagePath}`);
      }

      console.log('   實際路徑:', imagePath);

      // 使用 manus-upload-file 上傳圖片
      const command = `manus-upload-file "${imagePath}"`;
      console.log('   執行命令:', command);

      const { stdout, stderr } = await execAsync(command, {
        timeout: 120000, // 120 秒超時
      });

      if (stderr && !stderr.includes('CDN URL:')) {
        console.error('上傳錯誤:', stderr);
        throw new Error(`上傳失敗: ${stderr}`);
      }

      // 解析輸出獲取 CDN URL
      const output = stdout + stderr;
      let cdnUrl = '';

      for (const line of output.split('\n')) {
        if (line.includes('CDN URL:')) {
          cdnUrl = line.split('CDN URL:')[1].trim();
          break;
        }
      }

      if (!cdnUrl) {
        console.error('完整輸出:', output);
        throw new Error('無法從輸出中獲取 CDN URL');
      }

      console.log(`✅ 圖片已上傳: ${cdnUrl}`);

      return {
        url: cdnUrl,
        fileKey: path.basename(imagePath),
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
