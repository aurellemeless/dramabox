
const STATUSES = ['draft', 'published', 'scheduled', 'unpublished'] as const;
export type PublicationStatus = (typeof STATUSES)[number];

export type Episode = {
    id:string;
    title: string;
    number: number;
    summary: string;
    status: PublicationStatus;
    videoStatus: 'missing' | 'processing' | 'ready';
    durationSeconds?: number;
    videoUrl?: string;
    subtitlesUrl?: string;
    publishedAt?: string;
    updatedAt:string;
    publishOnReady: boolean;
    seriesId:string;
}

export type Series = {
    id:string;
    title: string;
    synopsis: string;
    classification: 'TP'|'16'|'12'|'10';
    status: PublicationStatus;
    city: string;
    posterUrl: string;
    publishedAt?: string;
    updatedAt:string;
    displayAI: boolean;
    episodeCount:number;
}

export type HomeRow = {
    id: string;
    title: string;
    seriesIds: string[];
}

export type SeriesListParams = {
    order:OrderType;
    sort: SortField;
    page: number;
    size:number;
    status?:PublicationStatus;
    q?:string;
};
export  type SeriesListResponse = {
    items: Series[];
    total:number;
    page:number;
    size:number;
}

const ORDER = ['asc', 'desc'] as const;
const SORT_FIELDS = ['updatedAt', 'title'] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type OrderType = (typeof ORDER)[number];

// type guards

export function isSortField(value: string): value is SortField{
    return (SORT_FIELDS as readonly string[]).includes(value);
}

export function isOrder(value: string): value is OrderType{
    return (ORDER as readonly string[]).includes(value);
}

export function isStatus(value: string): value is PublicationStatus{
    return (STATUSES as readonly string[]).includes(value);
}