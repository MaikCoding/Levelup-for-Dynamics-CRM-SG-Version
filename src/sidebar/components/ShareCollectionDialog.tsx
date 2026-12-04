import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Box,
  Typography,
  TextField,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Autocomplete,
} from '@mui/material';
import {
  Collections as CollectionIcon,
  Code as CodeIcon,
  Share as ShareIcon,
  CheckCircle as SuccessIcon,
  GitHub as GitHubIcon,
  Send as SendIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import { CustomCommand } from '#types/custom-commands';
import { ShareCollectionData } from '#services/GitHubApiService';

interface ShareCollectionDialogProps {
  open: boolean;
  commands: CustomCommand[];
  onShare: (collectionData: ShareCollectionData) => Promise<void>;
  onClose: () => void;
}

const categories = [
  'Form Actions',
  'Navigation',
  'Data Management',
  'UI Enhancement',
  'Development Tools',
  'Workflow Automation',
  'Reporting & Analytics',
  'User Management',
  'Business Process',
  'Other',
];

const dynamicsVersions = [
  'Any',
  'Dynamics 365 Online',
  'Dynamics 365 (on-premises)',
  'Power Platform',
  'Dynamics 365 Customer Engagement',
  'Dynamics 365 Finance & Operations',
  'Version 9.2+',
];

const commonTags = [
  'workflow',
  'automation',
  'reporting',
  'data-migration',
  'integration',
  'productivity',
  'business-process',
  'data-management',
  'ui-enhancement',
  'analytics',
  'user-management',
  'development',
  'utilities',
];

const steps = [
  'Befehle auswählen',
  'Details zur Sammlung',
  'Sicherheit & Qualität',
  'Vorschau & Teilen',
];

const ShareCollectionDialog: React.FC<ShareCollectionDialogProps> = ({
  open,
  commands,
  onShare,
  onClose,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedCommands, setSelectedCommands] = useState<Set<string>>(new Set());
  const [collectionName, setCollectionName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [author, setAuthor] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [dynamicsVersion, setDynamicsVersion] = useState('Any');
  const [contactInfo, setContactInfo] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareComplete, setShareComplete] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Safety checklist state
  const [safetyChecklist, setSafetyChecklist] = useState({
    tested: false,
    noSensitiveData: false,
    bestPractices: false,
    confirmations: false,
    publicLicense: false,
  });

  useEffect(() => {
    if (open) {
      // Reset state when dialog opens
      setActiveStep(0);
      setSelectedCommands(new Set());
      setCollectionName('');
      setDescription('');
      setCategory('');
      setAuthor('');
      setTags([]);
      setDynamicsVersion('Any');
      setContactInfo('');
      setIsSharing(false);
      setShareComplete(false);
      setErrors([]);
      setSafetyChecklist({
        tested: false,
        noSensitiveData: false,
        bestPractices: false,
        confirmations: false,
        publicLicense: false,
      });
    }
  }, [open]);

  const handleCommandToggle = (commandId: string) => {
    const newSelected = new Set(selectedCommands);
    if (newSelected.has(commandId)) {
      newSelected.delete(commandId);
    } else {
      newSelected.add(commandId);
    }
    setSelectedCommands(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedCommands.size === commands.length) {
      setSelectedCommands(new Set());
    } else {
      setSelectedCommands(new Set(commands.map(cmd => cmd.id)));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: string[] = [];

    switch (step) {
      case 0: // Select Commands
        if (selectedCommands.size === 0) {
          newErrors.push('Bitte wählen Sie mindestens einen Befehl zum Teilen aus');
        }
        break;
      case 1: // Collection Details
        if (!collectionName.trim()) {
          newErrors.push('Name der Sammlung ist erforderlich');
        }
        if (!description.trim()) {
          newErrors.push('Beschreibung der Sammlung ist erforderlich');
        } else if (description.length < 20) {
          newErrors.push('Die Beschreibung sollte mindestens 20 Zeichen lang sein');
        }
        if (!author.trim()) {
          newErrors.push('Name des Autors ist erforderlich');
        }
        if (!category.trim()) {
          newErrors.push('Kategorie ist erforderlich');
        }
        break;
      case 2: // Safety & Quality
        const requiredChecks = Object.values(safetyChecklist);
        if (!requiredChecks.every(checked => checked)) {
          newErrors.push(
            'Vor dem Teilen müssen alle Sicherheits- und Qualitätspunkte bestätigt werden'
          );
        }
        break;
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const buildGitHubIssueUrl = () => {
    const baseUrl =
      'https://github.com/rajyraman/level-up-community-commands/issues/new?template=share-command-collection.yml';
    const params = new URLSearchParams();

    if (collectionName.trim()) params.set('collection-name', collectionName.trim());
    if (description.trim()) params.set('description', description.trim());
    if (category.trim()) params.set('category', category.trim());
    if (tags.length > 0) params.set('tags', tags.join(', '));
    if (dynamicsVersion.trim()) params.set('dynamics-version', dynamicsVersion.trim());
    if (author.trim()) params.set('author-attribution', author.trim());
    if (contactInfo.trim()) params.set('contact-info', contactInfo.trim());

    // Add command count
    params.set('command-count', selectedCommands.size.toString());

    // Add commands JSON
    if (selectedCommands.size > 0) {
      const selectedCommandsList = commands.filter(cmd => selectedCommands.has(cmd.id));
      const commandsJson = JSON.stringify(
        {
          version: '1.0.0',
          exportedAt: Date.now(),
          commands: selectedCommandsList,
        },
        null,
        2
      );
      params.set('commands-json', commandsJson);
    }

    return `${baseUrl}&${params.toString()}`;
  };

  const handleShare = async () => {
    if (!validateStep(activeStep)) return;

    setIsSharing(true);
    try {
      const selectedCommandsList = commands.filter(cmd => selectedCommands.has(cmd.id));

      const collectionData: ShareCollectionData = {
        collectionName: collectionName.trim(),
        description: description.trim(),
        category: category.trim(),
        author: author.trim(),
        tags: tags,
        dynamicsVersion: dynamicsVersion.trim(),
        setupInstructions: '',
        commandCount: selectedCommandsList.length,
        commandsJson: JSON.stringify(
          {
            version: '1.0.0',
            exportedAt: Date.now(),
            commands: selectedCommandsList,
          },
          null,
          2
        ),
        workflowDiagram: undefined,
        contactInfo: contactInfo.trim() || undefined,
      };

      await onShare(collectionData);
      setShareComplete(true);
      setActiveStep(steps.length); // Move to success step
    } catch (error) {
      setErrors([`Sammlung konnte nicht geteilt werden: ${(error as Error).message}`]);
    } finally {
      setIsSharing(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0: // Select Commands
        return (
          <Box>
            <Typography variant='body2' color='text.secondary' mb={2}>
              Wählen Sie die Befehle aus, die diese Sammlung enthalten soll:
            </Typography>

            <Box mb={2}>
              <Button
                variant='outlined'
                size='small'
                onClick={handleSelectAll}
                startIcon={<CollectionIcon />}
              >
                {selectedCommands.size === commands.length ? 'Auswahl aufheben' : 'Alle auswählen'}
              </Button>
              <Typography variant='body2' color='text.secondary' mt={1}>
                {selectedCommands.size} von {commands.length} Befehlen ausgewählt
              </Typography>
            </Box>

            <FormGroup>
              {commands.map(command => (
                <Card key={command.id} variant='outlined' sx={{ mb: 1 }}>
                  <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={selectedCommands.has(command.id)}
                          onChange={() => handleCommandToggle(command.id)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant='subtitle2'>{command.name}</Typography>
                          <Typography variant='body2' color='text.secondary'>
                            {command.description || 'Keine Beschreibung'}
                          </Typography>
                        </Box>
                      }
                      sx={{ alignItems: 'flex-start', m: 0 }}
                    />
                  </CardContent>
                </Card>
              ))}
            </FormGroup>
          </Box>
        );

      case 1: // Collection Details
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label='Name der Sammlung *'
              value={collectionName}
              onChange={e => setCollectionName(e.target.value)}
              placeholder='z. B. Lead-Management-Suite, Tools zur Berichterstellung'
              helperText='Ein aussagekräftiger Name für Ihre Befehlssammlung'
              required
            />

            <TextField
              fullWidth
              label='Beschreibung der Sammlung *'
              value={description}
              onChange={e => setDescription(e.target.value)}
              multiline
              rows={3}
              placeholder='Beschreiben Sie, was diese Sammlung leistet und welches Geschäftsszenario sie abdeckt …'
              helperText='Erläutern Sie Zweck, Ablauf und Nutzen (mindestens 50 Zeichen)'
              required
            />

            <FormControl fullWidth required>
              <InputLabel>Hauptkategorie *</InputLabel>
              <Select
                value={category}
                onChange={e => setCategory(e.target.value)}
                label='Hauptkategorie *'
              >
                {categories.map(cat => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>Welche Kategorie passt am besten zu dieser Sammlung?</FormHelperText>
            </FormControl>

            <TextField
              fullWidth
              label='Name des Autors *'
              value={author}
              onChange={e => setAuthor(e.target.value)}
              placeholder='Ihr Name oder Ihre Organisation'
              helperText='Wie möchten Sie genannt werden?'
              required
            />

            <Autocomplete
              multiple
              options={commonTags}
              value={tags}
              onChange={(_, newValue) => setTags(newValue)}
              freeSolo
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant='outlined'
                    label={option}
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
              renderInput={params => (
                <TextField
                  {...params}
                  label='Tags'
                  placeholder='z. B. workflow, automation, reporting'
                  helperText='Fügen Sie passende, durch Kommas getrennte Tags hinzu, damit andere Ihre Sammlung finden'
                />
              )}
            />

            <FormControl fullWidth>
              <InputLabel>Dynamics 365/Power Apps-Version</InputLabel>
              <Select
                value={dynamicsVersion}
                onChange={e => setDynamicsVersion(e.target.value)}
                label='Dynamics 365/Power Apps-Version'
              >
                {dynamicsVersions.map(version => (
                  <MenuItem key={version} value={version}>
                    {version}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>
                Mit welcher Version bzw. welchen Versionen haben Sie diese Sammlung getestet?
              </FormHelperText>
            </FormControl>
          </Box>
        );

      case 2: // Safety & Quality
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity='info' icon={<SecurityIcon />}>
              <Typography variant='body2'>
                Bitte prüfen und bestätigen Sie alle Sicherheits- und Qualitätsanforderungen, bevor
                Sie Ihre Sammlung teilen.
              </Typography>
            </Alert>

            <TextField
              fullWidth
              label='Kontaktinformationen (optional)'
              value={contactInfo}
              onChange={e => setContactInfo(e.target.value)}
              placeholder='GitHub-Benutzername (z. B. @ihrbenutzername) oder E-Mail'
              helperText='Optional: Für Rückfragen (öffentlich sichtbar und automatisch im GitHub Issue eingetragen)'
            />

            <Typography variant='subtitle1' sx={{ mt: 2, mb: 1 }}>
              Checkliste für Sicherheit & Qualität
            </Typography>

            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={safetyChecklist.tested}
                    onChange={e =>
                      setSafetyChecklist(prev => ({ ...prev, tested: e.target.checked }))
                    }
                  />
                }
                label='Alle Befehle wurden getestet und funktionieren korrekt zusammen'
                required
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={safetyChecklist.noSensitiveData}
                    onChange={e =>
                      setSafetyChecklist(prev => ({ ...prev, noSensitiveData: e.target.checked }))
                    }
                  />
                }
                label='Kein Befehl enthält sensible Daten (URLs, Passwörter, persönliche Informationen)'
                required
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={safetyChecklist.bestPractices}
                    onChange={e =>
                      setSafetyChecklist(prev => ({ ...prev, bestPractices: e.target.checked }))
                    }
                  />
                }
                label='Der gesamte Code folgt JavaScript-Best-Practices und enthält hilfreiche Kommentare'
                required
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={safetyChecklist.confirmations}
                    onChange={e =>
                      setSafetyChecklist(prev => ({ ...prev, confirmations: e.target.checked }))
                    }
                  />
                }
                label='Destruktive Vorgänge erfordern eine passende Bestätigung durch den Benutzer'
                required
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={safetyChecklist.publicLicense}
                    onChange={e =>
                      setSafetyChecklist(prev => ({ ...prev, publicLicense: e.target.checked }))
                    }
                  />
                }
                label='Mir ist bewusst, dass dies öffentlich unter der MIT-Lizenz geteilt wird'
                required
              />
            </FormGroup>
          </Box>
        );

      case 3: // Preview & Share
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity='info' sx={{ mb: 2 }}>
              <Typography variant='body2'>
                Ihre Sammlung wird als GitHub Issue im Repository der Level Up Community geteilt.
                Die Community kann sie anschließend prüfen, testen und in die offizielle Sammlung
                aufnehmen.
              </Typography>
            </Alert>

            <Card variant='outlined'>
              <CardContent>
                <Typography variant='h6' gutterBottom>
                  <CollectionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Vorschau der Sammlung
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                  <Typography variant='body2'>
                    <strong>Name:</strong> {collectionName}
                  </Typography>
                  <Typography variant='body2'>
                    <strong>Kategorie:</strong> {category}
                  </Typography>
                  <Typography variant='body2'>
                    <strong>Autor:</strong> {author}
                  </Typography>
                  <Typography variant='body2'>
                    <strong>Dynamics-Version:</strong> {dynamicsVersion}
                  </Typography>
                  <Typography variant='body2'>
                    <strong>Befehle:</strong> {selectedCommands.size} ausgewählt
                  </Typography>
                </Box>

                <Typography variant='body2' paragraph>
                  <strong>Beschreibung:</strong> {description}
                </Typography>

                {tags.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant='body2' sx={{ mb: 1 }}>
                      <strong>Tags:</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {tags.map(tag => (
                        <Chip key={tag} label={tag} size='small' variant='outlined' />
                      ))}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            <Typography variant='subtitle2' mb={1}>
              Enthaltene Befehle:
            </Typography>
            <List dense>
              {commands
                .filter(cmd => selectedCommands.has(cmd.id))
                .map(command => (
                  <ListItem key={command.id}>
                    <ListItemIcon>
                      <CodeIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText
                      primary={command.name}
                      secondary={command.description || 'Keine Beschreibung'}
                    />
                  </ListItem>
                ))}
            </List>
          </Box>
        );

      default:
        return null;
    }
  };

  // Success state
  if (shareComplete) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <SuccessIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant='h5' gutterBottom>
            GitHub-Issue-Formular geöffnet!
          </Typography>
          <Typography variant='body1' color='text.secondary' paragraph>
            In einem neuen Browser-Tab wurde ein vorausgefülltes GitHub-Issue-Formular geöffnet.
            Prüfen Sie den Inhalt und senden Sie das Issue ab, um Ihre Sammlung mit der Community zu
            teilen.
          </Typography>
          <Button
            variant='outlined'
            startIcon={<GitHubIcon />}
            href={buildGitHubIssueUrl()}
            target='_blank'
            rel='noopener noreferrer'
            sx={{ mb: 2 }}
          >
            GitHub-Issue-Formular öffnen
          </Button>
          <Box>
            <Button onClick={handleClose} variant='contained'>
              Schließen
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' },
      }}
    >
      <DialogTitle>
        <Box display='flex' alignItems='center' gap={1}>
          <ShareIcon />
          Befehlssammlung teilen
        </Box>
      </DialogTitle>

      <DialogContent>
        <Stepper activeStep={activeStep} orientation='vertical'>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
              <StepContent>
                {renderStepContent(index)}
                <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                  {index > 0 && (
                    <Button onClick={handleBack} variant='outlined'>
                      Zurück
                    </Button>
                  )}
                  {index < steps.length - 1 ? (
                    <Button onClick={handleNext} variant='contained'>
                      Weiter
                    </Button>
                  ) : (
                    <Button
                      onClick={handleShare}
                      variant='contained'
                      disabled={isSharing || selectedCommands.size === 0}
                      startIcon={isSharing ? <CircularProgress size={20} /> : <SendIcon />}
                    >
                      {isSharing ? 'GitHub wird geöffnet …' : 'GitHub-Issue-Formular öffnen'}
                    </Button>
                  )}
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>

        {errors.length > 0 && (
          <Alert severity='error' sx={{ mt: 2 }}>
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isSharing}>
          Abbrechen
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ShareCollectionDialog;
