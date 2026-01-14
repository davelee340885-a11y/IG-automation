/**
 * Instagram 發佈服務
 * 通過後端 tRPC API 代理調用 Instagram Graph API
 */

import { trpc } from './trpc';

interface PublishRequest {
  postId: string;
  imageUrl: string;
  caption: string;
  title: string;
}

interface PublishResponse {
  success: boolean;
  mediaId?: string;
  postUrl?: string;
  message: string;
}

/**
 * 發佈貼文到 Instagram
 * 通過後端 tRPC API 代理調用 Instagram Graph API
 */
export async function publishPostToInstagram(
  request: PublishRequest,
  trpcClient: ReturnType<typeof trpc.useUtils>
): Promise<PublishResponse> {
  try {
    console.log('📤 開始發佈貼文到 Instagram...');

    // 步驟 1：上傳圖片到 S3
    console.log('📤 上傳圖片到 S3...');
    const { url: publicImageUrl } = await trpcClient.client.upload.uploadImage.mutate({
      imageUrl: request.imageUrl,
      filename: `${request.postId}.png`,
    });

    if (!publicImageUrl) {
      throw new Error('圖片上傳失敗');
    }

    console.log(`✅ 圖片已上傳: ${publicImageUrl}`);

    // 步驟 2：創建媒體容器
    console.log('📦 創建媒體容器...');
    const { creationId } = await trpcClient.client.instagram.createMediaContainer.mutate({
      imageUrl: publicImageUrl,
      caption: request.caption,
    });

    if (!creationId) {
      throw new Error('媒體容器創建失敗');
    }

    console.log(`✅ 媒體容器已創建: ${creationId}`);

    // 步驟 3：等待媒體處理完成
    console.log('⏳ 等待媒體處理...');
    let status = 'IN_PROGRESS';
    let attempts = 0;
    const maxAttempts = 10;

    while (status === 'IN_PROGRESS' && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 2000)); // 等待 2 秒
      const statusResult = await trpcClient.client.instagram.checkMediaStatus.query({
        creationId,
      });
      status = statusResult.status;
      attempts++;
      console.log(`   狀態: ${status}, 嘗試次數: ${attempts}/${maxAttempts}`);
    }

    // 支持包含描述的狀態字串（例如："Finished: Media has been uploaded...")
    const normalizedStatus = status.toUpperCase();
    if (!normalizedStatus.includes('FINISHED')) {
      throw new Error(
        `媒體處理超時或失敗。最終狀態: ${status}`
      );
    }

    console.log('✅ 媒體處理完成');

    // 步驟 4：發佈媒體
    console.log('📤 發佈媒體...');
    const { mediaId } = await trpcClient.client.instagram.publishMedia.mutate({
      creationId,
    });

    if (!mediaId) {
      throw new Error('媒體發佈失敗');
    }

    console.log(`✅ 媒體已發佈: ${mediaId}`);

    // 生成 Instagram 貼文 URL
    const postUrl = `https://www.instagram.com/p/${mediaId}/`;

    return {
      success: true,
      mediaId,
      postUrl,
      message: '貼文已成功發佈到 Instagram！',
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '發佈失敗';
    console.error('Publish error:', error);

    return {
      success: false,
      message: errorMessage,
    };
  }
}

/**
 * 驗證發佈請求
 */
export function validatePublishRequest(request: PublishRequest): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!request.postId) {
    errors.push('缺少 postId');
  }

  if (!request.imageUrl) {
    errors.push('缺少圖片 URL');
  }

  if (!request.caption || request.caption.trim().length === 0) {
    errors.push('缺少貼文內容');
  }

  if (!request.title || request.title.trim().length === 0) {
    errors.push('缺少貼文標題');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 記錄發佈歷史
 */
export function logPublishHistory(
  postId: string,
  mediaId: string,
  timestamp: Date
): void {
  const history = getPublishHistory();
  history.push({
    postId,
    mediaId,
    timestamp: timestamp.toISOString(),
  });

  // 只保留最近 100 條記錄
  if (history.length > 100) {
    history.shift();
  }

  localStorage.setItem('publish_history', JSON.stringify(history));
}

/**
 * 獲取發佈歷史
 */
export function getPublishHistory(): Array<{
  postId: string;
  mediaId: string;
  timestamp: string;
}> {
  try {
    const history = localStorage.getItem('publish_history');
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
}

/**
 * 清除發佈歷史
 */
export function clearPublishHistory(): void {
  localStorage.removeItem('publish_history');
}
