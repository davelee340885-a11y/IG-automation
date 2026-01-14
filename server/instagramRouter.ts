/**
 * Instagram API 代理路由
 * 解決前端直接調用 Instagram Graph API 的 CORS 問題
 */

import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';

// Instagram API 配置
const INSTAGRAM_GRAPH_API_VERSION = 'v24.0';
const INSTAGRAM_GRAPH_API_BASE = `https://graph.facebook.com/${INSTAGRAM_GRAPH_API_VERSION}`;

// 從環境變數讀取認證信息
const INSTAGRAM_ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const INSTAGRAM_ACCOUNT_ID = process.env.INSTAGRAM_ACCOUNT_ID;

if (!INSTAGRAM_ACCESS_TOKEN || !INSTAGRAM_ACCOUNT_ID) {
  console.error('Missing Instagram API credentials. Please set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_ACCOUNT_ID environment variables.');
}

/**
 * 創建媒體容器
 */
const createMediaContainer = publicProcedure
  .input(
    z.object({
      imageUrl: z.string().url(),
      caption: z.string(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      const response = await fetch(
        `${INSTAGRAM_GRAPH_API_BASE}/${INSTAGRAM_ACCOUNT_ID}/media`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image_url: input.imageUrl,
            caption: input.caption,
            access_token: INSTAGRAM_ACCESS_TOKEN,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `創建媒體容器失敗: ${errorData.error?.message || response.statusText}`,
        });
      }

      const data = await response.json();
      return {
        creationId: data.id,
      };
    } catch (error) {
      console.error('Create media container error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error instanceof Error ? error.message : '創建媒體容器失敗',
      });
    }
  });

/**
 * 檢查媒體容器狀態
 */
const checkMediaStatus = publicProcedure
  .input(
    z.object({
      creationId: z.string(),
    })
  )
  .query(async ({ input }) => {
    try {
      const response = await fetch(
        `${INSTAGRAM_GRAPH_API_BASE}/${input.creationId}?fields=status&access_token=${INSTAGRAM_ACCESS_TOKEN}`
      );

      if (!response.ok) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `檢查媒體狀態失敗: ${response.statusText}`,
        });
      }

      const data = await response.json();
      return {
        status: data.status,
      };
    } catch (error) {
      console.error('Check media status error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error instanceof Error ? error.message : '檢查媒體狀態失敗',
      });
    }
  });

/**
 * 發佈媒體
 */
const publishMedia = publicProcedure
  .input(
    z.object({
      creationId: z.string(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      const response = await fetch(
        `${INSTAGRAM_GRAPH_API_BASE}/${INSTAGRAM_ACCOUNT_ID}/media_publish`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            creation_id: input.creationId,
            access_token: INSTAGRAM_ACCESS_TOKEN,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `發佈媒體失敗: ${errorData.error?.message || response.statusText}`,
        });
      }

      const data = await response.json();
      return {
        mediaId: data.id,
      };
    } catch (error) {
      console.error('Publish media error:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: error instanceof Error ? error.message : '發佈媒體失敗',
      });
    }
  });

/**
 * 驗證 Access Token
 */
const verifyToken = publicProcedure.query(async () => {
  try {
    if (!INSTAGRAM_ACCESS_TOKEN || !INSTAGRAM_ACCOUNT_ID) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: '缺少 Instagram API 認證信息',
      });
    }

    // 使用 Graph API 驗證 Token
    const response = await fetch(
      `${INSTAGRAM_GRAPH_API_BASE}/${INSTAGRAM_ACCOUNT_ID}?fields=id,username&access_token=${INSTAGRAM_ACCESS_TOKEN}`
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: `Access Token 無效: ${errorData.error?.message || response.statusText}`,
      });
    }

    const data = await response.json();
    return {
      valid: true,
      accountId: data.id,
      username: data.username,
    };
  } catch (error) {
    console.error('Verify token error:', error);
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: error instanceof Error ? error.message : '驗證 Token 失敗',
    });
  }
});

/**
 * Instagram API 路由
 */
export const instagramRouter = router({
  verifyToken,
  createMediaContainer,
  checkMediaStatus,
  publishMedia,
});
