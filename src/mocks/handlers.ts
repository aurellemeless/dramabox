import { http, HttpResponse } from 'msw/http'
import { SERIES_SEED } from './series.json';
import { EPISODES_SEED } from './episodes.json';
import { isOrder, isSortField, type OrderType, type Series, type SortField } from '../types';

export const handlers = [
  http.get('/api/admin/series', ({ request }) => {
    const url = new URL(request.url);
    const sortParam = url.searchParams.get('sort') ?? '';
    const sort : SortField = isSortField(sortParam) ? sortParam :'updatedAt';
    const orderParam = url.searchParams.get('order') ?? '';
    const order : OrderType = isOrder(orderParam) ? orderParam :'desc';
    const page = Number(url.searchParams.get('page') || 1);
    const size = Number(url.searchParams.get('size') || 10);
    // const status = url.searchParams.get('satus');
    // const q = url.searchParams.get('q');
    // pagination start index
    const startIndex = Number(page-1) * Number(size);

   const items :Series[]= [...SERIES_SEED].sort((a,b)=> {
      const result = a[sort].localeCompare(b[sort],'fr');
      return order === 'desc' ?result :-result;
    });

    return HttpResponse.json({
      items: items.slice(startIndex, startIndex + Number(size)),
      total: SERIES_SEED.length,
      page,
      size
    })
  }),
  http.get('/api/admin/series/:id', ({ params }) => {
    const series = SERIES_SEED.find(({ id }) => params.id === id);

    if (!series) {
      return  HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }

    return HttpResponse.json(series);
  }),
  http.get('/api/admin/series/:id/episodes', ({ params }) => {
    const series = SERIES_SEED.find(({ id }) => params.id === id);
    if(!series){
      return  HttpResponse.json({ message: 'Série introuvable' }, { status: 404 });
    }
    const episode = EPISODES_SEED.filter(({ seriesId }) => params.id === seriesId)
    if (episode.length ===0) {
      return HttpResponse.json({ message: 'Episode introuvable' }, { status: 404 });
    }

    return HttpResponse.json(episode);
  }),

];