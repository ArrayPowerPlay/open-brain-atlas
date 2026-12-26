/**
 * The settings of an experiment, its examples, and the buttons to pause, train, send, reset and share.
 */
import { useId, useState, useSyncExternalStore } from 'react';
import { Button } from '../../../components/Button.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { CheckIcon, ChevronIcon, PauseIcon, PlayIcon, RestartIcon, ShareIcon } from '../../../components/icons.tsx';
import type { LabExperiment, LabParam, LabSettings } from '../../../data/lab/index.ts';
import { countLinks } from '../../../data/lab/links.ts';
import { formatMessage, useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import type { Clock } from '../../lessons/clock/clock.ts';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import { formatSettings } from '../settings.ts';
import type { Simulation } from '../simulation.ts';
import styles from './SettingsPanel.module.css';

interface ControlProps {
  param: LabParam;
  value: number;
  onChange: (value: number) => void;
}

/** Options that fit beside the name of the setting on a phone. */
const MOST_BESIDE = 4;

/** Renders the control that fits the kind of a setting. All of them are native inputs, so that the keyboard works. */
function Control({ param, value, onChange }: ControlProps) {
  const { pick } = useI18n();
  const id = useId();
  const label = pick(param.label);
  if (param.kind === 'range') {
    const text = `${value}${pick(param.unit)}`;
    return (
      <div className={styles.range}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{text}</output>
        <input
          id={id}
          type="range"
          className={styles.slider}
          min={param.min}
          max={param.max}
          step={param.step}
          value={value}
          aria-valuetext={text}
          style={{ ['--filled' as string]: `${((value - param.min) / (param.max - param.min)) * 100}%` }}
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
      </div>
    );
  }
  if (param.kind === 'menu') {
    return (
      <div className={styles.menu}>
        <label htmlFor={id}>{label}</label>
        <span>
          <select id={id} value={value} onChange={(event) => onChange(Number(event.currentTarget.value))}>
            {param.groups.map((group, index) => {
              const options = group.options.map((option) => (
                <option key={option.value} value={option.value}>{pick(option.label)}</option>
              ));
              return group.label ? <optgroup key={index} label={pick(group.label)}>{options}</optgroup> : options;
            })}
          </select>
          <ChevronIcon />
        </span>
      </div>
    );
  }
  if (param.kind === 'links') {
    // Connections are made in the picture. Here is only how many there are.
    return (
      <p className={styles.count}>
        <span>{label}</span>
        <output>{`${countLinks(value)}/${param.most}`}</output>
      </p>
    );
  }
  const many = param.kind === 'choice' && param.options.length > MOST_BESIDE;
  return (
    <fieldset className={`${styles.group} ${many ? styles.many : ''}`}>
      <legend>{label}</legend>
      <div className={styles.options}>
        {param.kind === 'choice'
          ? param.options.map((option) => (
              <label key={option.value}>
                <input type="radio" className="visually-hidden" name={id} checked={option.value === value} onChange={() => onChange(option.value)} />
                {pick(option.label)}
              </label>
            ))
          : Array.from({ length: param.count }, (_, piece) => (
              <label key={piece} className={styles.piece}>
                <input
                  type="checkbox"
                  className="visually-hidden"
                  aria-label={formatMessage(pick(param.piece), { n: piece + 1 })}
                  checked={(value & (1 << piece)) !== 0}
                  onChange={() => onChange(value ^ (1 << piece))}
                />
                <span aria-hidden="true">{piece + 1}</span>
              </label>
            ))}
      </div>
    </fieldset>
  );
}

/**
 * Copies a link with the current settings. Where the browser does not allow that, it shows the link instead. `brief`
 * leaves out the words on the button, for rows that have no room for them.
 */
function ShareButton({ link, brief }: { link: string; brief: boolean }) {
  const { t } = useI18n();
  const [state, setState] = useState<{ link: string; copied: boolean }>();
  // A link that was copied before the last change is out of date.
  const now = state?.link === link ? state : undefined;
  /** Tries to copy the link. */
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState({ link, copied: true });
    } catch {
      setState({ link, copied: false });
    }
  };
  const words = t(now?.copied ? 'lab.shared' : 'lab.share');
  return (
    <>
      {brief ? (
        <>
          <IconButton label={words} onClick={() => void copy()}>
            {now?.copied ? <CheckIcon /> : <ShareIcon />}
          </IconButton>
          <span className="visually-hidden" aria-live="polite">{now?.copied && words}</span>
        </>
      ) : (
        <Button onClick={() => void copy()}>
          <ShareIcon />
          <span aria-live="polite">{words}</span>
        </Button>
      )}
      {now && !now.copied && (
        <label className={styles.link}>
          {t('lab.shareBy')}
          <input readOnly value={link} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </>
  );
}

interface SettingsPanelProps {
  experiment: LabExperiment;
  settings: LabSettings;
  onChange: (settings: LabSettings) => void;
  onReset: () => void;
  clock: Clock;
  simulation: Simulation;
}

/** Renders the panel. */
export function SettingsPanel({ experiment, settings, onChange, onReset, clock, simulation }: SettingsPanelProps) {
  const { t, pick } = useI18n();
  const playing = useClockValue(clock, (current) => current.isPlaying());
  const training = useSyncExternalStore(simulation.subscribe, () => simulation.isTraining?.() ?? false);
  const link = new URL(formatRoute({ tab: 'lab', experiment: experiment.id, settings: formatSettings(experiment, settings) }), window.location.href).href;
  return (
    <section className={styles.panel} aria-label={t('lab.controls')}>
      <div className={styles.controls}>
        {experiment.params.map((param) => (
          <Control key={param.id} param={param} value={settings[param.id]!} onChange={(value) => onChange({ ...settings, [param.id]: value })} />
        ))}
      </div>
      <div className={`${styles.actions} ${simulation.send ? styles.close : ''}`}>
        {simulation.train && (
          <Button
            variant="primary"
            disabled={training}
            onClick={() => {
              simulation.train?.();
              clock.play();
            }}
          >
            {t(training ? 'lab.training' : 'lab.train')}
          </Button>
        )}
        {simulation.send && (
          <Button
            variant="primary"
            onClick={() => {
              simulation.send?.();
              clock.play();
            }}
          >
            {t('lab.send')}
          </Button>
        )}
        <IconButton label={t(playing ? 'lab.pause' : 'lab.play')} onClick={() => (playing ? clock.pause() : clock.play())}>
          {playing ? <PauseIcon /> : <PlayIcon />}
        </IconButton>
        <IconButton label={t('lab.reset')} onClick={onReset}>
          <RestartIcon />
        </IconButton>
        <ShareButton link={link} brief={simulation.send !== undefined} />
      </div>
      <div className={styles.presets} role="group" aria-label={t('lab.presets')}>
        <span aria-hidden="true">{t('lab.presets')}</span>
        {experiment.presets.map((preset) => {
          const isOn = Object.entries(preset.settings).every(([id, value]) => settings[id] === value);
          return (
            <button key={preset.id} type="button" aria-pressed={isOn} onClick={() => onChange(Object.assign({}, settings, preset.settings))}>
              {pick(preset.label)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
