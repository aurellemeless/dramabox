import { Alert, Box, Button, CircularProgress } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router";
import { useGetSeriesByIdQuery } from "../../services/api";
import SeriesForm from "../components/SeriesForm";

const EditSeriesPage = () => {
    const { id = '' } = useParams();
    const { data: series, isLoading, isError } = useGetSeriesByIdQuery(id);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 720 }}>
            <Button component={RouterLink} to="/studio" sx={{ alignSelf: 'flex-start' }}>
                ← Retour au catalogue
            </Button>

            {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                    <CircularProgress aria-label="Chargement de la série" />
                </Box>
            )}
            {isError && <Alert severity="error">Série introuvable ou erreur de chargement.</Alert>}

            {/* key: remount the uncontrolled form when the series changes. */}
            {series && <SeriesForm key={series.id} series={series} />}
        </Box>
    );
}

export default EditSeriesPage;
