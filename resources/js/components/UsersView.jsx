import React, { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { getUsers } from '../services/api';

function UsersView() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const rows = useMemo(
        () =>
            users.map((u) => ({
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
            })),
        [users]
    );

    const columns = [
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 180 },
        { field: 'email', headerName: 'Email', flex: 1, minWidth: 220 },
        { field: 'role', headerName: 'Role', width: 140 },
    ];

    useEffect(() => {
        let isMounted = true;
        (async () => {
            setLoading(true);
            try {
                const response = await getUsers();
                if (isMounted) {
                    setUsers(response.data || []);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        })();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    Users
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Manage and view registered users.
                </Typography>
            </Box>

            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <DataGrid
                    rows={rows}
                    columns={columns}
                    autoHeight
                    loading={loading}
                    disableRowSelectionOnClick
                    initialState={{
                        pagination: { paginationModel: { pageSize: 10, page: 0 } },
                    }}
                    pageSizeOptions={[5, 10, 25, 50]}
                    sx={{
                        border: 'none',
                        '& .MuiDataGrid-columnHeaders': {
                            borderRadius: 2,
                            backgroundColor: 'rgba(102, 126, 234, 0.06)',
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                        },
                        '& .MuiDataGrid-cell': {
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                        },
                        '& .MuiDataGrid-row:hover': {
                            backgroundColor: 'rgba(102, 126, 234, 0.04)',
                        },
                    }}
                />
            </Paper>
        </Box>
    );
}

export default UsersView;


