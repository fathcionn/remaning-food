import { View } from 'react-native';

import { Card, Skeleton } from '@/components/ui';

// Mirrors OfferCard's layout so list screens shimmer instead of spinning.
export function OfferCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-3xl p-0">
      <Skeleton className="h-[160px] rounded-none" />
      <View className="gap-2 p-3.5">
        <View className="flex-row items-center justify-between">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </View>
        <Skeleton className="h-3 w-1/3" />
        <View className="mt-1.5 flex-row items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-3 w-12" />
        </View>
      </View>
    </Card>
  );
}

export function OfferListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <View className="gap-3 px-4 py-3">
      {Array.from({ length: count }).map((_, i) => (
        <OfferCardSkeleton key={i} />
      ))}
    </View>
  );
}
