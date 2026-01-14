import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { publishPostToInstagram, validatePublishRequest, logPublishHistory } from '@/lib/publishService';
import { trpc } from '@/lib/trpc';
import type { Post } from '@/hooks/usePostsData';

interface PublishNowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
  onPublished?: (postId: string) => void;
}

export function PublishNowDialog({
  open,
  onOpenChange,
  post,
  onPublished,
}: PublishNowDialogProps) {
  const trpcUtils = trpc.useUtils();
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    success: boolean;
    mediaId?: string;
    url?: string;
    message: string;
  } | null>(null);

  if (!post) return null;

  const handlePublish = async () => {
    setPublishing(true);
    setPublishResult(null);

    try {
      toast.loading('正在發佈到 Instagram...');

      // 驗證發佈請求
      const publishRequest = {
        postId: post.id,
        imageUrl: post.imageUrl,
        caption: `${post.content}\n\n${post.hashtags}`,
        title: post.mainTitle,
      };

      const validation = validatePublishRequest(publishRequest);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }

      // 調用發佈服務
      const result = await publishPostToInstagram(publishRequest, trpcUtils);

      if (result.success && result.mediaId) {
        // 記錄發佈歷史
        logPublishHistory(post.id, result.mediaId, new Date());

        setPublishResult({
          success: true,
          mediaId: result.mediaId,
          url: result.postUrl,
          message: result.message,
        });

        toast.success('發佈成功！');

        // 觸發回調
        if (onPublished) {
          onPublished(post.id);
        }
      } else {
        throw new Error(result.message || '發佈失敗');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '發佈失敗';
      setPublishResult({
        success: false,
        message: errorMessage,
      });

      toast.error(errorMessage);
      console.error('Publish error:', error);
    } finally {
      setPublishing(false);
    }
  };

  const handleClose = () => {
    setPublishResult(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            即時發佈貼文
          </DialogTitle>
        </DialogHeader>

        {!publishResult ? (
          <div className="space-y-4">
            {/* 貼文預覽 */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">標題</p>
                <p className="font-semibold text-sm text-gray-900">{post.mainTitle}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">內容</p>
                <p className="text-sm text-gray-700 line-clamp-3">{post.content}</p>
              </div>

              <div className="bg-gray-100 rounded overflow-hidden">
                <img
                  src={post.imageUrl}
                  alt={post.mainTitle}
                  className="w-full h-auto max-h-48 object-cover"
                />
              </div>
            </div>

            {/* 警告信息 */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-800">
                確認發佈此貼文到 @healoop.io Instagram？發佈後無法撤銷。
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {publishResult.success ? (
              <>
                {/* 成功狀態 */}
                <div className="flex justify-center py-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-75"></div>
                    <div className="relative bg-green-100 rounded-full p-4">
                      <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="font-semibold text-gray-900">發佈成功！</p>
                  <p className="text-sm text-gray-600">{publishResult.message}</p>
                </div>

                {publishResult.mediaId && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Media ID</p>
                    <p className="text-xs font-mono text-gray-900 break-all">
                      {publishResult.mediaId}
                    </p>
                  </div>
                )}

                {publishResult.url && (
                  <Button
                    onClick={() => {
                      if (publishResult.url) {
                        window.open(publishResult.url, '_blank');
                      }
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    查看 Instagram 貼文
                  </Button>
                )}
              </>
            ) : (
              <>
                {/* 失敗狀態 */}
                <div className="flex justify-center py-6">
                  <div className="bg-red-100 rounded-full p-4">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="font-semibold text-gray-900">發佈失敗</p>
                  <p className="text-sm text-red-600">{publishResult.message}</p>
                </div>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          {!publishResult ? (
            <>
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={publishing}
              >
                取消
              </Button>
              <Button
                onClick={handlePublish}
                disabled={publishing}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                {publishing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    發佈中...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    確認發佈
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button onClick={handleClose} className="w-full">
              關閉
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
