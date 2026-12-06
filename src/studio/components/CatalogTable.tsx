import { Link } from "react-router";
import type { OrderType, Series, SortField } from "../../types";
import StatusBadge from "./StatusBadge";
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel } from "@mui/material";

const dateFormatter = new Intl.DateTimeFormat("fr-FR");

type CatalogTableProps = {
    items: Series[];
    sort: SortField;
    order: OrderType;
    page: number;
    size: number;
    total: number;
    onSortChange: (field: SortField) => void;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
};

const CatalogTable = ({ items, order, sort, page, size, total, onSortChange, onPageChange, onSizeChange }: CatalogTableProps) => {
    return (
        <Paper>
            <TableContainer>
                <Table aria-label="Liste des séries">
                    <TableHead>
                        <TableRow>
                            <TableCell>Affiche</TableCell>
                            <TableCell sortDirection={sort === 'title' ? order : false}>
                                <TableSortLabel active={sort === 'title'} direction={order} onClick={() => onSortChange('title')}>
                                    Titre
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>Statut</TableCell>
                            <TableCell>Épisodes</TableCell>
                            <TableCell sortDirection={sort === 'updatedAt' ? order : false}>
                                <TableSortLabel active={sort === 'updatedAt'} direction={order} onClick={() => onSortChange('updatedAt')}>
                                    Mise à jour
                                </TableSortLabel>
                            </TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map(({ id, title, posterUrl, status, episodeCount, updatedAt }) => (
                            <TableRow key={id}>
                                <TableCell><img src={posterUrl} alt="" width={32} /></TableCell>
                                <TableCell><Link to={`series/${id}`}>{title}</Link></TableCell>
                                <TableCell><StatusBadge status={status} /></TableCell>
                                <TableCell>{episodeCount}</TableCell>
                                <TableCell>{dateFormatter.format(new Date(updatedAt))}</TableCell>
                                <TableCell>
                                    <Link aria-label={`Modifier ${title}`} to={`series/${id}`}>Modifier</Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {/* MUI pages are 0-based, the API is 1-based. */}
            <TablePagination
                component="div"
                count={total}
                page={page - 1}
                rowsPerPage={size}
                rowsPerPageOptions={[10, 25]}
                onPageChange={(_, newPage) => onPageChange(newPage + 1)}
                onRowsPerPageChange={(event) => onSizeChange(Number(event.target.value))}
                labelRowsPerPage="Séries par page"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} sur ${count}`}
            />
        </Paper>
    );
}

export default CatalogTable;
