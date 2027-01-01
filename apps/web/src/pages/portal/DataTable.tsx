import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

export type DataTableColumn<Row> = {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  render?: (row: Row) => ReactNode;
};

const HEAD_CELL = {
  fontSize: '0.68rem',
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  color: 'text.secondary',
  fontWeight: 700,
  borderBottom: '1px solid',
  borderColor: 'divider',
  py: 1.25,
  whiteSpace: 'nowrap',
  bgcolor: 'background.paper',
} as const;

const BODY_CELL = {
  fontSize: '0.85rem',
  borderBottom: '1px solid',
  borderColor: 'divider',
  py: 1.25,
} as const;

const TABLE_ROW_SX = {
  transition: 'background-color 0.12s ease',
  '&:hover': { bgcolor: 'action.hover' },
  '&:last-child td': { borderBottom: 0 },
} as const;

export function DataTable<Row extends object>({
  title,
  columns,
  rows,
  empty,
  action,
  accent = '#a05a2c',
}: {
  title: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  empty: string;
  action?: ReactNode;
  accent?: string;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': { transform: 'none', boxShadow: '0 1px 3px rgba(14,14,14,0.06)' },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        },
      }}
    >
      <CardContent sx={{ p: 0, '&:last-child': { pb: 0 }, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 2, pb: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          {action}
        </Box>
        <TableContainer sx={{ maxHeight: '62vh', overflow: 'auto', flex: 1 }}>
          <Table size="small" stickyHeader sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.key} align={column.align || 'left'} sx={HEAD_CELL}>
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow sx={TABLE_ROW_SX}>
                  <TableCell
                    colSpan={columns.length}
                    align="center"
                    sx={{ ...BODY_CELL, color: 'text.secondary', py: 4, borderBottom: 0 }}
                  >
                    {empty}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row, index) => {
                const record = row as Record<string, unknown>;
                const id = record._id ?? record.id ?? index;
                return (
                  <TableRow key={String(id)} sx={TABLE_ROW_SX}>
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        align={column.align || 'left'}
                        sx={{ ...BODY_CELL, whiteSpace: 'nowrap' }}
                      >
                        {column.render ? column.render(row) : String(record[column.key] ?? '—')}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}
