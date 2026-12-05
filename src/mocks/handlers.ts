import { http, HttpResponse } from 'msw/http'
import { SERIES_SEED } from './series.json';
import { EPISODES_SEED } from './episodes.json';
import { isOrder, isSortField, isStatus, type OrderType, type PublicationStatus, type Series, type SortField } from '../types';

export const handlers = [
  http.get('/api/admin/series', ({ request }) => {
    const url = new URL(request.url);
    const sortParam = url.searchParams.get('sort') ?? '';
    const sort: SortField = isSortField(sortParam) ? sortParam : 'updatedAt';
    const orderParam = url.searchParams.get('order') ?? '';
    const order: OrderType = isOrder(orderParam) ? orderParam : 'desc';
    const page = Number(url.searchParams.get('page') || 1);
    const size = Number(url.searchParams.get('size') || 10);
    const statusParam = url.searchParams.get('status') ?? '';
    const status: PublicationStatus | null = isStatus(statusParam) ? statusParam : null;
    const q = url.searchParams.get('q') || '';
    // pagination start index
    const startIndex = (page - 1) * size;
    const itemsByStatus: Series[] = status 
    ? SERIES_SEED.filter(({ status: pubStatus }) => status === pubStatus) 
    : SERIES_SEED;

    const items = itemsByStatus.filter((series) => series.title.toLocaleLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => {
        const result = a[sort].localeCompare(b[sort], 'fr');
        return order === 'desc' ? -result : result;
      });

    return HttpResponse.json({
      items: items.slice(startIndex, startIndex + size),
      total: items.length,
      page,
      size
    })
  }),
  http.get('/api/admin/series/:id', ({ params }) => {
    const series = SERIES_SEED.find(({ id }) => params.id === id);

    if (!series) {
      return HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }

    return HttpResponse.json(series);
  }),
  http.get('/api/admin/series/:id/episodes', ({ params }) => {
    const series = SERIES_SEED.find(({ id }) => params.id === id);
    if (!series) {
      return HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }
    const episodes = EPISODES_SEED.filter(({ seriesId }) => params.id === seriesId)
    return HttpResponse.json(episodes);
  }),

];