import React from 'react';
import { useTheme } from '#contexts/ThemeContext';
import { Button, ButtonGroup, Tooltip } from '@mui/material';
import { LightMode, DarkMode } from '@mui/icons-material';

const ThemeSwitchButtons: React.FC = () => {
  const { mode, toggleTheme } = useTheme();
  return (
    <ButtonGroup
      variant='outlined'
      size='small'
      sx={{
        borderRadius: 0,
        bgcolor: 'transparent',
        '& .MuiButton-root': {
          minWidth: 40,
          color: 'text.primary',
          borderColor: 'divider',
        },
        '& .MuiButton-contained': {
          bgcolor: 'action.selected',
          color: 'text.primary',
          boxShadow: 'none',
          '&:hover': {
            bgcolor: 'action.hover',
          },
        },
        '& .MuiButton-outlined': {
          borderColor: 'divider',
          color: 'text.secondary',
          '&:hover': {
            bgcolor: 'action.hover',
            borderColor: 'divider',
          },
        },
      }}
    >
      <Tooltip title='Zum hellen Modus wechseln' arrow placement='top'>
        <Button
          onClick={() => mode !== 'light' && toggleTheme()}
          variant={mode === 'light' ? 'contained' : 'outlined'}
          aria-label='Zum hellen Modus wechseln'
        >
          <LightMode fontSize='small' />
        </Button>
      </Tooltip>
      <Tooltip title='Zum Dark Mode wechseln' arrow placement='top'>
        <Button
          onClick={() => mode !== 'dark' && toggleTheme()}
          variant={mode === 'dark' ? 'contained' : 'outlined'}
          aria-label='Zum Dark Mode wechseln'
        >
          <DarkMode fontSize='small' />
        </Button>
      </Tooltip>
    </ButtonGroup>
  );
};

export default ThemeSwitchButtons;
