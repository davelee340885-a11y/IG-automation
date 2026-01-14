import { useState, useEffect } from 'react';
import { usePostsData } from '@/hooks/usePostsData';
import { PostCard } from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function ReviewPage() {
  const { posts, loading, error, updatePost, toggleApproval, getApprovedPosts } = usePostsData();
  const [publishTime, setPublishTime] = useState('08:00'); // 香港時間早上 8 點
  const [batchName, setBatchName] = useState('第 1 批');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入貼文中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="p-6 max-w-md border-red-200 bg-red-50">
          <div className="flex items-center gap-3 text-red-700">
            <AlertCircle className="w-6 h-6" />
            <div>
              <h2 className="font-semibold">載入失敗</h2>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const approvedPosts = getApprovedPosts();
  const approvalRate = posts.length > 0 ? Math.round((approvedPosts.length / posts.length) * 100) : 0;

  const handlePublish = () => {
    if (approvedPosts.length === 0) {
      toast.error('請先勾選至少一篇貼文');
      return;
    }

    // 這裡會連接到自動發佈系統
    toast.success(`已排程 ${approvedPosts.length} 篇貼文，將於每天 ${publishTime} 發佈`);
    console.log('Approved posts:', approvedPosts);
  };

  const handleSelectAll = () => {
    posts.forEach(post => {
      if (!post.approved) {
        toggleApproval(post.id);
      }
    });
  };

  const handleDeselectAll = () => {
    posts.forEach(post => {
      if (post.approved) {
        toggleApproval(post.id);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* 頂部導航 */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Healoop Instagram 貼文審核</h1>
              <p className="text-sm text-gray-500 mt-1">檢閱、編輯並批准貼文發佈</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">批次：<span className="font-semibold">{batchName}</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 主要內容區 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 控制按鈕 */}
            <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleSelectAll}
                  variant="outline"
                  size="sm"
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  全選
                </Button>
                <Button
                  onClick={handleDeselectAll}
                  variant="outline"
                  size="sm"
                  className="border-gray-300"
                >
                  取消全選
                </Button>
              </div>
            </Card>

            {/* 貼文列表 */}
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onUpdate={(field, value) => updatePost(post.id, field, value)}
                  onToggleApproval={() => toggleApproval(post.id)}
                  onPublish={(postId) => {
                    console.log(`Post ${postId} published successfully`);
                  }}
                />
              ))}
            </div>
          </div>

          {/* 側邊欄 - 發佈設定 */}
          <div className="space-y-6">
            {/* 統計卡片 */}
            <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">已批准</span>
                  <span className="text-3xl font-bold text-green-600">{approvedPosts.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${approvalRate}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  共 {posts.length} 篇貼文 ({approvalRate}%)
                </p>
              </div>
            </Card>

            {/* 發佈時間設定 */}
            <Card className="p-6 border-blue-200 bg-blue-50">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                發佈設定
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    每日發佈時間（香港時間）
                  </label>
                  <Input
                    type="time"
                    value={publishTime}
                    onChange={(e) => setPublishTime(e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    系統將在每天此時間自動發佈一篇已批准的貼文
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    批次名稱
                  </label>
                  <Input
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    placeholder="例如：第 1 批"
                    className="w-full"
                  />
                </div>
              </div>
            </Card>

            {/* 發佈按鈕 */}
            <Button
              onClick={handlePublish}
              disabled={approvedPosts.length === 0}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-6 rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              排程發佈 ({approvedPosts.length})
            </Button>

            {/* 發佈摘要 */}
            {approvedPosts.length > 0 && (
              <Card className="p-4 bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200">
                <h4 className="font-semibold text-sm text-gray-900 mb-3">發佈摘要</h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-gray-600">貼文數量：</span>
                    <span className="font-semibold text-gray-900">{approvedPosts.length} 篇</span>
                  </p>
                  <p>
                    <span className="text-gray-600">發佈時間：</span>
                    <span className="font-semibold text-gray-900">每天 {publishTime}</span>
                  </p>
                  <p>
                    <span className="text-gray-600">發佈週期：</span>
                    <span className="font-semibold text-gray-900">{Math.ceil(approvedPosts.length)} 天</span>
                  </p>
                  <p className="text-xs text-gray-500 pt-2 border-t border-yellow-200">
                    ✓ 已準備好自動發佈
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
