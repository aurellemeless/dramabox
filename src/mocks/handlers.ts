import { delay } from 'msw';
import { http, HttpResponse } from 'msw/http'
import { db } from './db';
import { isOrder, isSortField, isStatus, type OrderType, type PublicationStatus, type Series, type SortField } from '../types';

export const handlers = [
  http.get('/api/admin/series', async ({ request }) => {
    await delay();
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
    ? db.series.filter(({ status: pubStatus }) => status === pubStatus) 
    : db.series;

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
  http.get('/api/admin/series/:id', async ({ params }) => {
    await delay();
    const series = db.series.find(({ id }) => params.id === id);

    if (!series) {
      return HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }

    return HttpResponse.json(series);
  }),
  http.get('/api/admin/series/:id/episodes', async ({ params }) => {
    await delay();
    const series = db.series.find(({ id }) => params.id === id);
    if (!series) {
      return HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }
    const episodes = db.episodes.filter(({ seriesId }) => params.id === seriesId)
    return HttpResponse.json(episodes);
  }),
  // Partial update: only the fields sent are changed.
  http.patch<{ id: string }, Partial<Omit<Series, 'id'>>>('/api/admin/series/:id', async ({ params, request }) => {
    await delay();
    const index = db.series.findIndex(({ id }) => params.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }
    const changes = await request.json();
    // Server-side validation.
    if (changes.title !== undefined && changes.title.trim() === '') {
      return HttpResponse.json({ message: 'Le titre est obligatoire' }, { status: 422 });
    }
    const updated: Series = { ...db.series[index], ...changes, id: db.series[index].id, updatedAt: new Date().toISOString() };
    db.series[index] = updated;
    return HttpResponse.json(updated);
  }),

];