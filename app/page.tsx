import Image from 'next/image';
import { PostsExample } from '@/components/posts-example';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            TanStack Query + Axios Demo
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            This demo showcases TanStack Query (React Query) with Axios for powerful data fetching, 
            caching, and state management. Try creating, deleting posts and notice how the cache updates automatically.
          </p>
        </div>
        <PostsExample />
      </div>
    </main>
  );
}
