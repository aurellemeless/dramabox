import { Chip, type ChipProps } from "@mui/material";
import type { PublicationStatus } from "../../types";

const STATUS_BADGE : Record<PublicationStatus,{label:string, color:ChipProps['color']}> = {
    draft:{
        label: 'Brouillon',
        color: 'default'
    },
    scheduled: {
        label: 'Programmée',
        color: 'info'
    },
    published: {
        label: 'Publiée',
        color: 'success'
    },
    unpublished: {
        label: 'Non publiée',
        color: 'warning'
    },
};

const StatusBadge = ({status}:{status:PublicationStatus})=>{
    const {label, color} = STATUS_BADGE[status];
    return (<Chip label={label} color={color} size="small"/>);
}

export default StatusBadge;