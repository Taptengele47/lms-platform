import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { wishlistApi } from '../api/extras.api';
import { useAuth } from '../contexts/AuthContext';

export function useWishlist() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => wishlistApi.list().then((r) => r.data.data),
    enabled: !!user,
  });

  const ids = new Set((data || []).map((w) => w.courseId));

  const add = useMutation({
    mutationFn: (courseId) => wishlistApi.add(courseId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const remove = useMutation({
    mutationFn: (courseId) => wishlistApi.remove(courseId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const toggle = (courseId) => (ids.has(courseId) ? remove.mutate(courseId) : add.mutate(courseId));

  return { items: data || [], isWishlisted: (id) => ids.has(id), toggle };
}
