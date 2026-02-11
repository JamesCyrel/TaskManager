import React from 'react';
import {
    Box,
    Divider,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from '@mui/material';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';

const drawerWidth = 260;

function Sidebar({ open, variant, onClose, selected, onSelect }) {
    const content = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Toolbar sx={{ px: 2 }}>
                <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}
                >
                    Task Manager
                </Typography>
            </Toolbar>
            <Divider />

            <Box sx={{ p: 1.5, flex: 1 }}>
                <List disablePadding>
                    <ListItemButton
                        selected={selected === 'tasks'}
                        onClick={() => onSelect('tasks')}
                        sx={{ borderRadius: 2, mb: 0.5 }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <AssignmentOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="Dashboard" />
                    </ListItemButton>

                    <ListItemButton
                        selected={selected === 'users'}
                        onClick={() => onSelect('users')}
                        sx={{ borderRadius: 2 }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <PeopleAltOutlinedIcon />
                        </ListItemIcon>
                        <ListItemText primary="Users" />
                    </ListItemButton>
                </List>
            </Box>
        </Box>
    );

    return (
        <Drawer
            open={open}
            variant={variant}
            onClose={onClose}
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    backgroundImage:
                        'linear-gradient(180deg, rgba(102,126,234,0.05) 0%, rgba(118,75,162,0.02) 35%, rgba(255,255,255,1) 100%)',
                },
            }}
        >
            {content}
        </Drawer>
    );
}

export default Sidebar;

export { drawerWidth };

