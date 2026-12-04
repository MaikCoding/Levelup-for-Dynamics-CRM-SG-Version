import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Switch,
  FormControlLabel,
  Divider,
  Link,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  GitHub as GitHubIcon,
  Settings as SettingsIcon,
  Check as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Launch as LaunchIcon,
} from '@mui/icons-material';
import { githubApiService } from '#services/GitHubApiService';

interface GitHubIntegrationSettingsProps {
  onToast: (message: string, severity: 'success' | 'info' | 'warning' | 'error') => void;
}

const GitHubIntegrationSettings: React.FC<GitHubIntegrationSettingsProps> = ({ onToast }) => {
  const [config, setConfig] = useState({
    owner: '',
    repo: '',
  });
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    tested: boolean;
    success: boolean;
    error?: string;
    repoInfo?: any;
  }>({ tested: false, success: false });
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Load saved configuration on mount
  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      // Load from Chrome storage
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const result = await chrome.storage.local.get(['github_config']);
        if (result.github_config) {
          const savedConfig = result.github_config;
          setConfig(savedConfig);
          // Update the service configuration
          githubApiService.configure(savedConfig);
        }
      }
    } catch (error) {
      console.error('Failed to load GitHub configuration:', error);
    }
  };

  const saveConfiguration = async () => {
    try {
      // Save to Chrome storage
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ github_config: config });
      }

      // Update the service configuration
      githubApiService.configure(config);
      onToast('GitHub-Konfiguration erfolgreich gespeichert', 'success');
    } catch (error) {
      console.error('Failed to save GitHub configuration:', error);
      onToast('Konfiguration konnte nicht gespeichert werden', 'error');
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setConnectionStatus({ tested: false, success: false });

    try {
      // Update service config with current form values
      githubApiService.configure(config);

      // Test basic connectivity
      const connectionResult = await githubApiService.testConnection();

      if (connectionResult.success) {
        // Get repository information
        const repoResult = await githubApiService.getRepositoryInfo();

        setConnectionStatus({
          tested: true,
          success: true,
          repoInfo: repoResult.success ? repoResult.data : null,
        });

        onToast('GitHub-Verbindung erfolgreich!', 'success');
      } else {
        setConnectionStatus({
          tested: true,
          success: false,
          error: connectionResult.error,
        });

        onToast(`Verbindung fehlgeschlagen: ${connectionResult.error}`, 'error');
      }
    } catch (error) {
      setConnectionStatus({
        tested: true,
        success: false,
        error: error instanceof Error ? error.message : 'Unbekannter Fehler',
      });

      onToast('Verbindungstest fehlgeschlagen', 'error');
    } finally {
      setTesting(false);
    }
  };

  const handleConfigChange = (field: string, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    // Reset connection status when config changes
    if (connectionStatus.tested) {
      setConnectionStatus({ tested: false, success: false });
    }
  };

  const isConfigValid = config.owner.trim() && config.repo.trim();

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box display='flex' alignItems='center' mb={2}>
          <GitHubIcon sx={{ mr: 1 }} />
          <Typography variant='h6'>GitHub-Integration</Typography>
        </Box>

        <Alert severity='info' sx={{ mb: 2 }}>
          <Typography variant='body2'>
            Konfigurieren Sie die GitHub-Integration, um Ihre eigenen Befehle mit der Level Up
            Community zu teilen. Befehle werden geteilt, indem ein vorausgefülltes
            GitHub-Issue-Formular in Ihrem Browser geöffnet wird – keine Authentifizierung
            erforderlich!
          </Typography>
        </Alert>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label='Repository-Besitzer'
            value={config.owner}
            onChange={e => handleConfigChange('owner', e.target.value)}
            placeholder='ihrbenutzername'
            helperText='GitHub-Benutzername oder Organisationsname'
            size='small'
            required
          />

          <TextField
            label='Repository-Name'
            value={config.repo}
            onChange={e => handleConfigChange('repo', e.target.value)}
            placeholder='level-up-community-commands'
            helperText='Name des Repositorys mit den Community-Befehlen'
            size='small'
            required
          />

          <FormControlLabel
            control={
              <Switch checked={showAdvanced} onChange={e => setShowAdvanced(e.target.checked)} />
            }
            label='Erweiterte Optionen anzeigen'
          />

          {showAdvanced && (
            <>
              <Divider />
              <Alert severity='info' sx={{ mt: 1 }}>
                <Typography variant='body2'>
                  <strong>Keine Authentifizierung erforderlich:</strong> Befehle werden geteilt,
                  indem ein vorausgefülltes GitHub-Issue-Formular in Ihrem Browser geöffnet wird.
                  Weder Personal Access Tokens noch Authentifizierung nötig!
                </Typography>
              </Alert>
            </>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant='contained'
            onClick={saveConfiguration}
            disabled={!isConfigValid}
            size='small'
          >
            Konfiguration speichern
          </Button>

          <Button
            variant='outlined'
            onClick={testConnection}
            disabled={!isConfigValid || testing}
            startIcon={testing ? <CircularProgress size={16} /> : <RefreshIcon />}
            size='small'
          >
            {testing ? 'Wird getestet …' : 'Verbindung testen'}
          </Button>

          {connectionStatus.tested && (
            <Chip
              icon={connectionStatus.success ? <CheckIcon /> : <ErrorIcon />}
              label={connectionStatus.success ? 'Verbunden' : 'Fehlgeschlagen'}
              color={connectionStatus.success ? 'success' : 'error'}
              size='small'
            />
          )}
        </Box>

        {connectionStatus.tested && !connectionStatus.success && connectionStatus.error && (
          <Alert severity='error' sx={{ mt: 2 }}>
            <Typography variant='body2'>
              <strong>Verbindungsfehler:</strong> {connectionStatus.error}
            </Typography>
          </Alert>
        )}

        {connectionStatus.success && connectionStatus.repoInfo && (
          <Alert severity='success' sx={{ mt: 2 }}>
            <Box>
              <Typography variant='body2' gutterBottom>
                <strong>Repository-Informationen:</strong>
              </Typography>
              <Box
                sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, fontSize: '0.875rem' }}
              >
                <Box>Name: {connectionStatus.repoInfo.name}</Box>
                <Box>
                  Beschreibung: {connectionStatus.repoInfo.description || 'Keine Beschreibung'}
                </Box>
                <Box>
                  Stars: {connectionStatus.repoInfo.stars} | Forks:{' '}
                  {connectionStatus.repoInfo.forks}
                </Box>
                <Box>Offene Issues: {connectionStatus.repoInfo.openIssues}</Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                  <Link
                    href={connectionStatus.repoInfo.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Repository anzeigen
                    <LaunchIcon fontSize='small' />
                  </Link>
                </Box>
              </Box>
            </Box>
          </Alert>
        )}

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography variant='body2' color='text.secondary' gutterBottom>
            <InfoIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
            So funktioniert es:
          </Typography>
          <Typography variant='body2' color='text.secondary' component='div'>
            <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
              <li>
                Klicken Sie auf „Sammlung teilen“, um ein vorausgefülltes GitHub-Issue-Formular in
                Ihrem Browser zu öffnen
              </li>
              <li>
                Prüfen Sie den generierten Inhalt und senden Sie das Issue ab (GitHub-Konto
                erforderlich)
              </li>
              <li>Community-Mitglieder können Ihren Befehl prüfen, testen und Feedback geben</li>
              <li>Freigegebene Befehle werden für alle in die offizielle Sammlung aufgenommen</li>
            </ul>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default GitHubIntegrationSettings;
