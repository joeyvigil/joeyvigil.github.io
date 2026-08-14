import type { Unit } from '../types.ts';

/** Rendered as `systemctl status` output. */
export const units: Unit[] = [
  {
    name: 'msc-mechatronics.service',
    title: 'M.S. Engineering — Emphasis in Mechatronics',
    loaded: 'loaded (/etc/edu/csu-pueblo.conf; enabled; preset: enabled)',
    active: 'active (exited) since May 2019',
    state: 'exited',
    detail: [
      'Colorado State University – Pueblo · Aug 2017 – May 2019',
      'Control systems, embedded design, robotics, and the mathematics under them.',
    ],
  },
  {
    name: 'bsc-mechatronics.service',
    title: 'B.S. Mechatronics Engineering — Minor in Mathematics',
    loaded: 'loaded (/etc/edu/csu-pueblo.conf; enabled; preset: enabled)',
    active: 'active (exited) since May 2016',
    state: 'exited',
    detail: [
      'Colorado State University – Pueblo · Aug 2011 – May 2016',
      'Electrical, mechanical, and software, taught as one discipline.',
    ],
  },
  {
    name: 'fe-electrical-computer.service',
    title: 'FE Electrical & Computer — Engineer in Training',
    loaded: 'loaded (/etc/certs/ncees.conf; enabled)',
    active: 'active (exited) since Sep 2016',
    state: 'exited',
    detail: ['NCEES Fundamentals of Engineering exam — PASS.'],
  },
  {
    name: 'gre.service',
    title: 'Graduate Record Examination',
    loaded: 'loaded (/etc/certs/ets.conf; enabled)',
    active: 'active (exited) since Jul 2017',
    state: 'exited',
    detail: [
      '161 quantitative (78th percentile) · 154 verbal (65th percentile) · 3.0 analytical writing.',
    ],
  },
  {
    name: 'shipping.timer',
    title: 'Continuous delivery of side projects',
    loaded: 'loaded (/etc/systemd/system/shipping.timer; enabled)',
    active: 'active (waiting) since 2016',
    state: 'active',
    detail: [
      '84 public repositories · packages on the AUR · a game on Google Play · Trigger: whenever something is annoying enough.',
    ],
  },
];
