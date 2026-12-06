import { Alert, Button, Checkbox, FormControlLabel, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { useActionState } from "react";
import { useUpdateSeriesMutation } from "../../services/api";
import { isStatus, type Series } from "../../types";

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Brouillon' },
    { value: 'scheduled', label: 'Programmée' },
    { value: 'published', label: 'Publiée' },
    { value: 'unpublished', label: 'Non publiée' },
] as const;

const CLASSIFICATION_OPTIONS = [
    { value: 'TP', label: 'Tout public' },
    { value: '10', label: '-10 ans' },
    { value: '12', label: '-12 ans' },
    { value: '16', label: '-16 ans' },
] as const;

type SeriesFormProps = {
    series: Series;
};

type FormState = { error: string | null; saved: boolean };

const INITIAL_STATE: FormState = { error: null, saved: false };

function isClassification(value: string): value is Series['classification'] {
    return CLASSIFICATION_OPTIONS.some((option) => option.value === value);
}

// fetchBaseQuery errors look like { status, data: { message } }.
function getErrorMessage(error: unknown): string {
    if (typeof error === 'object' && error !== null && 'data' in error) {
        const data = error.data;
        if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
            return data.message;
        }
    }
    return "L'enregistrement a échoué. Réessayez.";
}

// Uncontrolled fields (name + defaultValue): the action reads them from FormData.
// TODO: SubmitButton with useFormStatus, page <title>.
const SeriesForm = ({ series }: SeriesFormProps) => {
    const [updateSeries] = useUpdateSeriesMutation();

    async function saveSeries(_previousState: FormState, formData: FormData): Promise<FormState> {
        const status = String(formData.get('status'));
        const classification = String(formData.get('classification'));

        if (!isStatus(status) || !isClassification(classification)) {
            return { error: 'Statut ou classification invalide.', saved: false };
        }

        try {
            // unwrap() throws on error so the catch block runs.
            await updateSeries({
                id: series.id,
                title: String(formData.get('title')),
                synopsis: String(formData.get('synopsis')),
                city: String(formData.get('city')),
                status,
                classification,
                displayAI: formData.get('displayAI') === 'on',
            }).unwrap();

            return { error: null, saved: true };
        } catch (error) {
            return { error: getErrorMessage(error), saved: false };
        }
    }

    const [state, formAction, isPending] = useActionState(saveSeries, INITIAL_STATE);

    return (
        <Paper sx={{ p: 4 }}>
            <form action={formAction}>
                <Stack spacing={3}>
                    <Typography variant="h5" component="h1">Modifier « {series.title} »</Typography>

                    <TextField name="title" label="Titre" defaultValue={series.title} required />

                    <TextField
                        name="synopsis"
                        label="Synopsis"
                        defaultValue={series.synopsis}
                        multiline
                        minRows={4}
                    />

                    <TextField name="city" label="Ville" defaultValue={series.city} />

                    <Stack direction="row" spacing={2}>
                        <TextField select name="status" label="Statut" defaultValue={series.status} sx={{ flex: 1 }}>
                            {STATUS_OPTIONS.map(({ value, label }) => (
                                <MenuItem key={value} value={value}>{label}</MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            name="classification"
                            label="Classification"
                            defaultValue={series.classification}
                            sx={{ flex: 1 }}
                        >
                            {CLASSIFICATION_OPTIONS.map(({ value, label }) => (
                                <MenuItem key={value} value={value}>{label}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>

                    <FormControlLabel
                        control={<Checkbox name="displayAI" defaultChecked={series.displayAI} />}
                        label="Afficher la mention « Créé avec l'IA »"
                    />

                    {state.error && <Alert severity="error">{state.error}</Alert>}
                    {state.saved && <Alert severity="success">Modifications enregistrées.</Alert>}
                    <Button type="submit" variant="contained" disabled={isPending} sx={{ alignSelf: 'flex-start' }}>
                        {isPending ? 'Enregistrement…' : 'Enregistrer'}
                    </Button>
                </Stack>
            </form>
        </Paper>
    );
}

export default SeriesForm;
