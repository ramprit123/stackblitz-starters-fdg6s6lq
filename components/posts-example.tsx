'use client';

import { useState } from 'react';
import { usePosts, useCreatePost, useDeletePost } from '@/hooks/use-posts';
import { Loader2, Plus, Trash2, RefreshCw } from 'lucide-react';

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export function PostsExample() {
  const [newPost, setNewPost] = useState({ title: '', body: '' });
  
  const { data: posts, isLoading, error, refetch } = usePosts();
  const createPostMutation = useCreatePost();
  const deletePostMutation = useDeletePost();

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.body.trim()) return;

    try {
      await createPostMutation.mutateAsync({
        title: newPost.title,
        body: newPost.body,
        userId: 1,
      });
      setNewPost({ title: '', body: '' });
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  const handleDeletePost = async (id: number) => {
    try {
      await deletePostMutation.mutateAsync(id);
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading posts...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="text-red-500 mb-4">
          Error loading posts: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center space-x-2 mx-auto px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Posts Management</h2>
        <p className="text-gray-600 mb-6">
          This example demonstrates TanStack Query with Axios for data fetching, caching, and mutations.
        </p>

        {/* Create Post Form */}
        <form onSubmit={handleCreatePost} className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold mb-4">Create New Post</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                id="title"
                type="text"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter post title..."
              />
            </div>
            <div>
              <label htmlFor="body" className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                id="body"
                value={newPost.body}
                onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter post content..."
              />
            </div>
            <button
              type="submit"
              disabled={createPostMutation.isPending || !newPost.title.trim() || !newPost.body.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {createPostMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{createPostMutation.isPending ? 'Creating...' : 'Create Post'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Posts ({posts?.length || 0})</h3>
          <button
            onClick={() => refetch()}
            className="flex items-center space-x-2 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>

        {posts?.slice(0, 10).map((post: Post) => (
          <div key={post.id} className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {post.title}
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {post.body}
                </p>
                <div className="mt-3 text-xs text-gray-500">
                  Post ID: {post.id} | User ID: {post.userId}
                </div>
              </div>
              <button
                onClick={() => handleDeletePost(post.id)}
                disabled={deletePostMutation.isPending}
                className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                title="Delete post"
              >
                {deletePostMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Query Status */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-2">Query Status</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
          <div>Error: {error ? 'Yes' : 'No'}</div>
          <div>Posts Count: {posts?.length || 0}</div>
          <div>Create Mutation: {createPostMutation.isPending ? 'Pending' : 'Idle'}</div>
          <div>Delete Mutation: {deletePostMutation.isPending ? 'Pending' : 'Idle'}</div>
        </div>
      </div>
    </div>
  );
}