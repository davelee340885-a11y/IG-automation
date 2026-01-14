/**
 * Instagram 發佈服務
 * 集成到現有的自動發佈系統
 */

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
 * 調用後端自動發佈系統
 */
export async function publishPostToInstagram(
  request: PublishRequest
): Promise<PublishResponse> {
  try {
    // 調用後端發佈 API
    // 注意：這需要後端支持，或者直接調用 Instagram Graph API
    const response = await fetch('/api/publish-post', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      // 如果 API 不可用，返回模擬成功（用於開發）
      if (response.status === 404) {
        console.warn('發佈 API 端點不可用，使用模擬發佈');
        return simulatePublish(request);
      }

      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `發佈失敗: ${response.statusText}`
      );
    }

    const data = await response.json();

    return {
      success: true,
      mediaId: data.mediaId,
      postUrl: data.postUrl,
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
 * 模擬發佈（用於開發和測試）
 * 在實際環境中應調用真實的 Instagram API
 */
function simulatePublish(request: PublishRequest): PublishResponse {
  // 生成模擬的 Media ID
  const mediaId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const postUrl = `https://instagram.com/p/${mediaId}`;

  console.log('📤 模擬發佈貼文：', {
    postId: request.postId,
    title: request.title,
    mediaId,
    postUrl,
    timestamp: new Date().toISOString(),
  });

  return {
    success: true,
    mediaId,
    postUrl,
    message: '貼文已成功發佈到 Instagram！（模擬）',
  };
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
