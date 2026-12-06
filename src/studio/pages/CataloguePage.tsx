import { useState } from "react";
import CatalogTable from "../components/CatalogTable";
import CatalogToolbar from "../components/CatalogToolbar";
import type { SeriesListParams, SortField } from "../../types";
import { useGetSeriesQuery } from "../../services/api";
import { Alert, Box, CircularProgress, LinearProgress } from "@mui/material";

const CataloguePage = () => {
    const [queryParams, setQueryParams] = useState<SeriesListParams>({ sort: 'updatedAt', order: 'desc', page: 1, size: 10 });
    const { data, isLoading, isFetching, isError } = useGetSeriesQuery(queryParams);

    const handleSortChange = (sort: SortField) => {
        setQueryParams((prev) => {
            // Same column: toggle order. New column: natural order.
            const order = prev.sort === sort
                ? (prev.order === 'asc' ? 'desc' : 'asc')
                : (sort === 'title' ? 'asc' : 'desc');
            return { ...prev, sort, order, page: 1 };
        });
    };
    const handlePageChange = (page: number) => {
        setQueryParams((prev) => ({ ...prev, page }));
    };
    const handleSizeChange = (size: number) => {
        setQueryParams((prev) => ({ ...prev, size, page: 1 }));
    };

    return (
        <div>
            <CatalogToolbar />
            {isError && <Alert severity="error">Échec du chargement du catalogue.</Alert>}
            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress aria-label="Chargement du catalogue" />
                </Box>
            ) : (
                <>
                    <Box sx={{ height: 4 }}>{isFetching && <LinearProgress aria-label="Mise à jour du catalogue" />}</Box>
                    <CatalogTable
                        items={data?.items ?? []}
                        sort={queryParams.sort}
                        order={queryParams.order}
                        page={queryParams.page}
                        size={queryParams.size}
                        total={data?.total ?? 0}
                        onSortChange={handleSortChange}
                        onPageChange={handlePageChange}
                        onSizeChange={handleSizeChange}
                    />
                </>
            )}
        </div>
    );
}

export default CataloguePage;
