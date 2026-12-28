import type { ListDef, Rocket } from '../types';
import {
  agenciesMap,
  categoriesMap,
  countriesMap,
  dataset,
  erasMap,
  formatDistanceAu,
  formatHeight,
  formatMass,
  formatPayload,
  formatSuccessRate,
  formatThrust,
  getReusabilityLabel,
  isLauncher,
  launchSitesMap,
  regionsMap,
  statusesMap,
} from './db';

export const CATEGORY_GUIDES: Record<string, { overview: string; engineering: string; legacy: string }> = {
  'heavy-launchers': {
    overview:
      'Heavy and super-heavy launch vehicles push orbital engineering to its thermodynamic and structural limits, delivering twenty metric tons to over one hundred metric tons into Low Earth Orbit.',
    engineering:
      'These towering stacks combine multi-engine liquid cores—burning kerosene, liquid hydrogen, hypergolic propellants, or liquid methane—with massive solid or liquid strap-on boosters. Cryogenic hydrogen upper stages maximize specific impulse for high-energy geostationary, lunar, and planetary escapes, while modern methalox designs target soot-free engine reuse and orbital refueling.',
    legacy:
      'Without heavy-lift capacity, neither Apollo Moon landings, modular space stations, nor multi-ton outer-system flagships like Cassini-Huygens and Europa Clipper would be physically possible within single launches.',
  },
  'medium-launchers': {
    overview:
      'Medium-lift launchers represent the backbone of global orbital logistics, balancing versatile payload margins (2 to 20 metric tons LEO) against manageable manufacturing complexity and pad cadence.',
    engineering:
      'Modern medium rockets range from modular expendable cores adaptable with varying strap-on motor counts to rapidly reusable vertical-landing first stages capable of twenty or more turnarounds. Flight computers actively manage aerodynamic loads through Max-Q throttling and pinpoint orbital inclination targeting.',
    legacy:
      'Workhorses such as Soyuz, Ariane 4, Delta II, Atlas V, PSLV, and Falcon 9 turned spaceflight from rare national spectacles into continuous infrastructure powering weather forecasting, navigation constellations, communications, and Mars exploration.',
  },
  'small-launchers': {
    overview:
      'Small-lift rockets sacrifice brute mass capacity—typically placing under 2,000 kg into Low Earth Orbit—to deliver dedicated orbital insertion, rapid pad readiness, and independence from rideshare schedules.',
    engineering:
      'Engineers rely on lightweight carbon-composite tanks, stacked solid-propellant motors, air-launch carrier jets, or novel battery-driven electric turbopumps to keep dry mass razor-thin and propulsion parts counts low.',
    legacy:
      'Historically, compact launchers like Juno I, Diamant A, Black Arrow, and Shavit granted emerging spacefaring nations their first autonomous doorway to orbit; today Electron, Vega-C, Epsilon, and Firefly Alpha sustain responsive science and microsat demand.',
  },
  'crew-spacecraft': {
    overview:
      'Human-rated spacecraft are self-contained lifeboats designed to protect astronauts through thunderous ascent vibration, harsh orbital vacuum, micrometeoroid hazards, and incandescent Mach 25 atmospheric reentry.',
    engineering:
      'Whether blunt ablative gumdrop capsules or ceramic-tiled winged spaceplanes, crew vehicles integrate triple-redundant avionics, closed-loop CO2 scrubbing and thermal regulation, launch escape abort motors, precision rendezvous docking mechanisms, and parachute, airbag, or runway recovery hardware.',
    legacy:
      'Every milestone in human off-world survival—from Gagarin’s Vostok orbit and Armstrong’s lunar touchdown to continuous ISS crew rotations and Artemis deep-space testing—depended on disciplined human-rating margins far stricter than cargo norms.',
  },
  'space-stations': {
    overview:
      'Space stations transform rockets and capsules into permanent research towns overhead, enabling multi-month microgravity biology, materials physics, astrophysics, and Earth-climate observation.',
    engineering:
      'Early monolithic stations squeezed tanks and laboratories inside a single booster fairing, whereas modular stations link specialized pressurized cores around central multi-port docking nodes fed by sprawling photovoltaic trusses, ammonia radiator wings, robotic manipulator arms, and ion or chemical reboost engines.',
    legacy:
      'Operating uninterruptedly from Salyut and Skylab through Mir, the International Space Station, and Tiangong, orbital outposts teach humanity how to keep water recycled, crews healthy, and complex hardware repaired far above Earth.',
  },
  'deep-space-probes': {
    overview:
      'Deep-space probes escape Earth’s gravity well to investigate worlds hundreds of millions or billions of kilometers away, where light-speed radio delays forbid real-time joystick control.',
    engineering:
      'Beyond Mars, dimming sunlight forces planners to pair giant ultra-sensitive solar arrays with radioisotope thermoelectric generators (RTGs) warmed by decaying plutonium-238. Probes combine gravity-assist slingshots, radiation-hardened titanium avionics vaults, star trackers, and multi-meter high-gain parabolic dishes.',
    legacy:
      'From Sputnik 1 and Luna 2 to Voyager 1 drifting beyond the Sun’s heliopause, robotic scouts redraw humanity’s map of the Solar System while answering fundamental questions about planetary origins and habitability.',
  },
  telescopes: {
    overview:
      'Space observatories eliminate Earth’s turbulent, light-absorbing atmosphere, opening crisp views across infrared, optical, ultraviolet, and high-energy X-ray wavelengths impossible to capture from mountain peaks.',
    engineering:
      'Optical and X-ray mirrors demand nanometer-level polishing paired with rigid carbon optical benches, precision reaction-wheel stabilization, and passive or cryogenic sunshields that cool sensitive focal arrays down near absolute zero.',
    legacy:
      'Hubble, Chandra, Spitzer, Kepler, Gaia, and James Webb have revealed thousands of exoplanets, traced dark-energy expansion, mapped two billion Milky Way stars, and imaged galaxies formed only a few hundred million years after the Big Bang.',
  },
  'rovers-landers': {
    overview:
      'Planetary rovers, stationary landers, and extraterrestrial aircraft confront the unforgiving finale of spaceflight: surviving high-speed entry, pinpoint descent, and sustained surface operations in alien gravity and dust.',
    engineering:
      'Entry, descent, and landing systems blend ablative aeroshells, supersonic parachutes, radar terrain-relative navigation, retrorocket hover cranes, or cushioning airbags. On the ground, rocker-bogie suspensions, solar or nuclear power sources, robotic sampling arms, and autonomous hazard-avoidance cameras keep exploration moving independently.',
    legacy:
      'From Viking 1’s pioneering Mars portraits and Opportunity’s 45-kilometer marathon to Ingenuity’s 72 Martian flights and Chandrayaan-3’s south-pole touchdown, surface craft bring planetary geology directly into human laboratories.',
  },
};

export const REGION_GUIDES: Record<string, { overview: string; geography: string }> = {
  'north-america': {
    overview:
      'North America anchors the highest cumulative volume of deep-space missions, crewed lunar flights, and commercial booster recoveries—blending NASA flagship programs with rapidly iterating private launch companies.',
    geography:
      'Coastal Florida pads at Kennedy Space Center and Cape Canaveral take advantage of eastern Atlantic corridors for low-inclination flights, Starbase hugs the Gulf of Mexico at low latitude, Vandenberg launches southward over the Pacific into polar orbits, and Wallops covers mid-Atlantic trajectories.',
  },
  europe: {
    overview:
      'European spaceflight relies on deep intergovernmental coordination through ESA, CNES, Avio, and Arianespace—balancing institutional Earth observation and science observatories with highly accurate geostationary commercial transport.',
    geography:
      'Though operated by European agencies, the primary Ariane and Vega spaceport sits near the equator in Kourou, French Guiana (5.2° N), gaining maximum rotational boost from Earth while maintaining safe over-ocean flight corridors across both northern and eastern azimuths.',
  },
  'russia-eurasia': {
    overview:
      'Russia, the former Soviet Union, and Ukraine forged the opening chapter of the Space Age, pioneering artificial satellites, human orbital flight, space stations, multi-chamber staged combustion engines, and high-cadence reliability.',
    geography:
      'High-latitude continental cosmodromes at Baikonur, Plesetsk, and Vostochny trade equatorial speed penalties for vast downrange steppes, while Ukraine’s Zenit-3SL bypassed inland limits altogether by launching vertically from a floating Pacific equatorial platform.',
  },
  'east-asia': {
    overview:
      'East Asia represents the fastest-expanding multi-nation orbital ecosystem today, uniting China’s heavy-lift and crewed station milestones, Japan’s precision hydrogen propulsion and sample-return mastery, and South Korea’s indigenous Nuri launcher.',
    geography:
      'Island and coastal pads such as Wenchang, Tanegashima, Uchinoura, and Naro grant clear over-water launch tracks, complemented inland by China’s legacy Jiuquan and Xichang complexes supporting human capsules and geostationary relays.',
  },
  'south-asia': {
    overview:
      'India’s ISRO built one of the world’s most frugal and dependable orbital ecosystems, scaling methodically from lightweight sounding rockets to PSLV polar workhorses, human-rated LVM3 boosters, Mars orbiters, and south-pole lunar landings.',
    geography:
      'Barrier-island launch pads at Satish Dhawan Space Centre in Sriharikota (13.7° N) enjoy open eastern visibility across the Bay of Bengal for geostationary launches alongside dog-leg corridors southward toward sun-synchronous Earth orbits.',
  },
  oceania: {
    overview:
      'Oceania has re-emerged from historic Cold War test flights into a dynamic hub for high-frequency commercial smallsat orbital insertion across quiet southern-hemisphere airspace.',
    geography:
      'Rocket Lab’s Mahia Peninsula spaceport in New Zealand offers virtually unobstructed polar and sun-synchronous ocean azimuths, echoing the vast empty ranges of South Australia’s Woomera site used during Britain’s Black Arrow era.',
  },
  'middle-east': {
    overview:
      'Israel maintains a uniquely specialized sovereign orbital capability dedicated to lightweight reconnaissance satellites built independently of foreign heavy launch suppliers.',
    geography:
      'Because populated land lies directly east, launches from Palmachim Airbase fire westward over the Mediterranean Sea into retrograde orbit—paying a steep velocity penalty against Earth’s rotation in exchange for unpopulated downrange safety.',
  },
  international: {
    overview:
      'Multilateral orbital partnerships pool budgets, heavy launch fleets, and scientific talent across continents to construct infrastructure too complex or costly for any single nation to operate independently.',
    geography:
      'From the International Space Station circling over nearly every inhabited latitude to equatorial Pacific sea-launch platforms at 0° latitude, global initiatives transcend fixed national borders and coastlines.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  'dawn-of-space':
    'Between 1957 and 1964, engineers adapted ballistic missiles into the first orbital rockets, launching Sputnik 1, Explorer 1, Luna 2, Vostok 1, Mercury, and Voskhod under immense Cold War urgency and raw analog guidance.',
  'apollo-race':
    'The Apollo & Moon Race era (1965–1975) scaled thrust and hydrogen propulsion tenfold—producing Saturn V, N1, Gemini rendezvous techniques, Apollo lunar landings, early Salyut and Skylab stations, and the first soft landings on Mars.',
  'shuttle-stations':
    'From 1976 to 1997, spaceflight pivoted toward winged reusability, long-term human living aboard Mir, commercial European Ariane dominance, outer-planet Grand Tour Voyager probes, Galileo, Cassini, and the Hubble Space Telescope.',
  'iss-discovery':
    'The ISS & Planetary Era (1998–2011) knit together global orbital assembly, robotic Mars geologists like Spirit, Opportunity, and Curiosity, Pluto-bound New Horizons, Kepler’s exoplanet census, and high-reliability Atlas V and Soyuz-2 fleets.',
  'commercial-reuse':
    'Between 2012 and 2021, private aerospace shattered the expendable-rocket assumption with autonomous Falcon 9 booster landings, commercial crew capsules, electric-pump smallsat launchers, JWST, Tiangong, and powered flight on Mars.',
  'new-horizon-artemis':
    'Since 2022, the Super-Heavy & Artemis Era has brought full-flow methalox Starship tests, SLS Block 1 lunar shakedowns, New Glenn, Ariane 6, Vulcan Centaur, H3, Chandrayaan-3’s south-pole landing, and Europa Clipper.',
};

export const STATUS_GUIDES: Record<string, string> = {
  active:
    'Active vehicles and spacecraft are currently operational in nominal primary service, executing launches, crew rotations, orbital observation campaigns, or planetary exploration.',
  retired:
    'Retired systems have completed their operational careers and been decommissioned, deorbited, or replaced by newer generations, though their engineering legacy underpins modern hardware.',
  'in-development':
    'Vehicles marked In Development are actively undergoing integrated flight test campaigns, qualification firing, or launch-pad integration ahead of full commercial or deep-space operational certification.',
  'completed-mission':
    'Completed Mission designates spacecraft, rovers, telescopes, or historic crewed flights that successfully fulfilled their planned objectives before ending contact or concluding flight operations.',
  'extended-mission':
    'Extended Mission vehicles continue collecting telemetry, scientific data, or interstellar measurements years—and in Voyager’s case, decades—beyond their original design lifetimes.',
};

export function buildGroupStats(items: Rocket[]) {
  const count = items.length;
  const activeCount = items.filter((r) => r.status_id === 'active' || r.status_id === 'extended-mission').length;
  const reusableCount = items.filter((r) => r.reusability === 'partial' || r.reusability === 'full').length;
  const launcherItems = items.filter(isLauncher);
  const totalMissions = items.reduce((sum, r) => sum + r.missions_count, 0);
  const tallest = [...items].sort((a, b) => b.height_m - a.height_m)[0] ?? null;
  const heaviest = [...items].sort((a, b) => b.mass_kg - a.mass_kg)[0] ?? null;
  const highestLeo = [...launcherItems].sort((a, b) => (b.payload_leo_kg ?? 0) - (a.payload_leo_kg ?? 0))[0] ?? null;
  const oldest = [...items].sort((a, b) => a.first_flight_year - b.first_flight_year)[0] ?? null;
  const newest = [...items].sort((a, b) => b.first_flight_year - a.first_flight_year)[0] ?? null;
  const avgLeo = launcherItems.length
    ? Math.round(launcherItems.reduce((sum, r) => sum + (r.payload_leo_kg ?? 0), 0) / launcherItems.length)
    : 0;
  return {
    count,
    activeCount,
    reusableCount,
    launcherCount: launcherItems.length,
    totalMissions,
    tallest,
    heaviest,
    highestLeo,
    oldest,
    newest,
    avgLeo,
  };
}

export function buildRocketFaqs(rocket: Rocket): Array<{ q: string; a: string }> {
  const category = categoriesMap.get(rocket.category_id);
  const agency = agenciesMap.get(rocket.agency_id);
  const era = erasMap.get(rocket.era_id);
  const status = statusesMap.get(rocket.status_id);
  const site = launchSitesMap.get(rocket.launch_site_id);

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How tall is ${rocket.name} and how much does it weigh?`,
      a: `${rocket.name} measures ${formatHeight(rocket.height_m)} in height (ranking #${rocket.height_rank} of ${dataset.counts.rockets} entries in this index, ${rocket.height_percentile}th percentile) with a characteristic diameter or span of ${rocket.diameter_m} m and a wet/deployed mass of ${formatMass(rocket.mass_kg)} (#${rocket.mass_rank} overall).`,
    },
    {
      q: `Who developed ${rocket.name} and where does it launch from?`,
      a: `${rocket.name} was developed by ${agency?.name ?? rocket.agency_name} (${rocket.country_name}) and is associated with ${site?.name ?? rocket.launch_site_name} in ${site?.location_label ?? rocket.launch_site_location}. It belongs to the ${era?.name ?? rocket.era_name} era and carries a current status of ${status?.name ?? rocket.status_name}.`,
    },
    {
      q: `When did ${rocket.name} first fly and how reliable is its record?`,
      a:
        rocket.missions_count === 0
          ? `${rocket.name} is currently scheduled for debut flight operations around ${rocket.first_flight_year} and has not yet accumulated orbital mission heritage in this index snapshot.`
          : `${rocket.name} made its maiden flight in ${rocket.first_flight_year}. Across ${rocket.missions_count.toLocaleString('en-US')} documented ${rocket.missions_count === 1 ? 'mission' : 'missions'}, its tracked success rate stands at ${formatSuccessRate(rocket.success_rate_pct, rocket.missions_count)}.`,
    },
    {
      q: isLauncher(rocket)
        ? `What is ${rocket.name}’s payload capacity to LEO, GTO, TLI, and Mars?`
        : `What is ${rocket.name}’s mission category and operational reach?`,
      a: isLauncher(rocket)
        ? `Rated maximum payload performance is ${formatPayload(rocket.payload_leo_kg)} to Low Earth Orbit, ${formatPayload(rocket.payload_gto_kg)} to Geostationary Transfer Orbit, ${formatPayload(rocket.payload_tli_kg)} to Trans-Lunar Injection, and ${formatPayload(rocket.payload_mars_kg)} toward Mars. Liftoff thrust reaches ${formatThrust(rocket.thrust_kn)}.`
        : `${rocket.name} is classified under ${category?.name ?? rocket.category_name} rather than as an orbital carrier rocket. Its peak documented distance from Earth or the Sun is ${formatDistanceAu(rocket.max_distance_au)}.`,
    },
    {
      q: `Is ${rocket.name} reusable?`,
      a:
        rocket.reusability === 'full'
          ? `Yes. ${rocket.name} is engineered for full reusability across primary launch stages or orbital return hardware.`
          : rocket.reusability === 'partial'
            ? `Partially. ${rocket.name} recovers and reuses major flight components (such as first-stage boosters, crew cabins, or fairings) while expending other hardware.`
            : rocket.reusability === 'expendable'
              ? `No. ${rocket.name} is operated as an expendable single-use flight vehicle.`
              : `Reusability is not applicable in booster terms because ${rocket.name} operates as a dedicated spacecraft, observatory, station, lander, or deep-space probe.`,
    },
    {
      q: `What makes ${rocket.name} historically and technically notable?`,
      a: `${rocket.technical_note} ${rocket.historical_note}`,
    },
  ];

  return faqs;
}

export function buildRocketEditorial(rocket: Rocket) {
  const category = categoriesMap.get(rocket.category_id);
  const region = regionsMap.get(rocket.region_id);
  const era = erasMap.get(rocket.era_id);
  const status = statusesMap.get(rocket.status_id);
  const agency = agenciesMap.get(rocket.agency_id);
  const site = launchSitesMap.get(rocket.launch_site_id);

  const propulsionOverview = isLauncher(rocket)
    ? `${rocket.name} sits in the ${category?.name ?? rocket.category_name} tier with a rated liftoff thrust of ${formatThrust(rocket.thrust_kn)} across ${rocket.stages ?? 1} ${rocket.stages === 1 ? 'stage' : 'stages'}. Its Low Earth Orbit lift capacity of ${formatPayload(rocket.payload_leo_kg)} ranks #${rocket.leo_rank} among all profiled launchers, while its full height of ${formatHeight(rocket.height_m)} places it in the ${rocket.height_percentile}th percentile of the 100-vehicle aerospace atlas. Reusability classification is ${getReusabilityLabel(rocket.reusability)}.`
    : `${rocket.name} operates as a specialized ${category?.name ?? rocket.category_name} asset rather than a carrier rocket. Measuring ${formatHeight(rocket.height_m)} across its tallest or primary deployed axis with a mass of ${formatMass(rocket.mass_kg)}, it ranks #${rocket.mass_rank} overall by mass across the 100-entry index. ${rocket.max_distance_au && rocket.max_distance_au > 0 ? `Its mission trajectory reaches approximately ${formatDistanceAu(rocket.max_distance_au)}, demanding autonomous navigation, thermal control, and deep-space communications far beyond Earth’s magnetic shielding.` : `Designed for sustained orbital operations, it relies on passive thermal management, attitude stabilization, and dedicated ground-station telemetry networks.`}`;

  const agencyContext = agency
    ? `${agency.name} (founded ${agency.founded_year}) serves as the lead agency or manufacturer. ${agency.description} Primary operations anchor around ${site?.name ?? rocket.launch_site_name} (${site?.location_label ?? rocket.launch_site_location}): ${site?.description ?? ''}`
    : '';

  return {
    propulsionOverview,
    agencyContext,
    categoryGuide: CATEGORY_GUIDES[rocket.category_id] ?? CATEGORY_GUIDES['medium-launchers'],
    regionGuide: REGION_GUIDES[rocket.region_id] ?? REGION_GUIDES['north-america'],
    eraGuide: ERA_GUIDES[rocket.era_id] ?? ERA_GUIDES['commercial-reuse'],
    statusGuide: STATUS_GUIDES[rocket.status_id] ?? STATUS_GUIDES.active,
    labels: {
      category: category?.name ?? rocket.category_name,
      region: region?.name ?? rocket.region_name,
      era: era?.name ?? rocket.era_name,
      status: status?.name ?? rocket.status_name,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'category' | 'era' | 'status' | 'agency' | 'country',
  name: string,
  items: Rocket[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const sampleNames = items.slice(0, 5).map((r) => r.name).join(', ');
  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many ${name} vehicles and spacecraft are cataloged here?`,
      a: `This ${kind} dossier tracks ${stats.count} profiled ${stats.count === 1 ? 'system' : 'systems'} (${stats.activeCount} active or in extended mission, ${stats.reusableCount} reusable), including ${sampleNames}${items.length > 5 ? ', plus additional entries in the table below' : ''}.`,
    },
    {
      q: `Which ${name} entry is the tallest and heaviest?`,
      a:
        stats.tallest && stats.heaviest
          ? `${stats.tallest.name} spans the greatest vertical height or primary dimension at ${formatHeight(stats.tallest.height_m)}, while ${stats.heaviest.name} posts the highest wet or deployed mass at ${formatMass(stats.heaviest.mass_kg)}.`
          : 'Dimension leaders are shown directly in the summary table.',
    },
    {
      q: `What is the flight heritage spanning ${name}?`,
      a: `Combined across all profiled entries in this group, records account for ${stats.totalMissions.toLocaleString('en-US')} documented flights or missions—ranging from ${stats.oldest ? `${stats.oldest.name} (${stats.oldest.first_flight_year})` : 'early pioneers'} through ${stats.newest ? `${stats.newest.name} (${stats.newest.first_flight_year})` : 'modern systems'}.`,
    },
  ];
  if (stats.highestLeo) {
    faqs.push({
      q: `Which ${name} rocket carries the highest payload to Low Earth Orbit?`,
      a: `${stats.highestLeo.name} leads with ${formatPayload(stats.highestLeo.payload_leo_kg)} to LEO, compared with an average of ${stats.avgLeo.toLocaleString('en-US')} kg across the ${stats.launcherCount} launchers in this group.`,
    });
  }
  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'category' | 'era' | 'status' | 'agency' | 'country',
  id: string,
  name: string,
  items: Rocket[]
): string[] {
  const stats = buildGroupStats(items);
  const paragraphs: string[] = [];

  if (kind === 'category') {
    const g = CATEGORY_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.engineering, g.legacy);
  } else if (kind === 'region') {
    const g = REGION_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.geography);
  } else if (kind === 'era') {
    if (ERA_GUIDES[id]) paragraphs.push(ERA_GUIDES[id]);
    paragraphs.push(
      `Across the ${stats.count} vehicles profiled in the ${name} cohort, engineers advanced structural efficiency, avionics autonomy, and propellant handling—accumulating ${stats.totalMissions.toLocaleString('en-US')} tracked launches and missions.`
    );
  } else if (kind === 'status') {
    if (STATUS_GUIDES[id]) paragraphs.push(STATUS_GUIDES[id]);
    paragraphs.push(
      `Entries classified as ${name} represent ${stats.count} percent of the 100-vehicle aerospace index, illustrating how engineering legacies transition from developmental tests through active flight heritage and extended science campaigns.`
    );
  } else if (kind === 'agency') {
    const ag = agenciesMap.get(id);
    if (ag) {
      paragraphs.push(`${ag.name} (founded ${ag.founded_year}): ${ag.description}`);
      const ctry = countriesMap.get(ag.country_id);
      if (ctry && REGION_GUIDES[ctry.region_id]) {
        paragraphs.push(REGION_GUIDES[ctry.region_id].overview);
        paragraphs.push(REGION_GUIDES[ctry.region_id].geography);
      }
    }
    const highlights = items
      .slice(0, 3)
      .map((r) => `${r.name} (${r.first_flight_year}): ${r.summary} ${r.technical_note}`)
      .join(' ');
    if (highlights) paragraphs.push(highlights);
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview);
      paragraphs.push(REGION_GUIDES[country.region_id].geography);
    }
    const highlights = items
      .slice(0, 3)
      .map((r) => `${r.name} (${r.agency_short}, ${r.first_flight_year}): ${r.summary} ${r.historical_note}`)
      .join(' ');
    if (highlights) paragraphs.push(highlights);
  }

  paragraphs.push(
    `Quantitative snapshot for ${name}: ${stats.count} total ${stats.count === 1 ? 'entry' : 'entries'}, ${stats.activeCount} currently active or operating in extended mission, and ${stats.reusableCount} incorporating reusable flight hardware. Combined mission count totals ${stats.totalMissions.toLocaleString('en-US')}.${stats.tallest ? ` ${stats.tallest.name} leads in height (${formatHeight(stats.tallest.height_m)}).` : ''}${stats.highestLeo ? ` ${stats.highestLeo.name} sets the LEO payload benchmark at ${formatPayload(stats.highestLeo.payload_leo_kg)}.` : ''}`
  );

  // Guarantee rich editorial context even for single-entry countries/agencies
  paragraphs.push(
    `Every entry in Rockets & Spacecraft Index is compiled inside a normalized SQLite schema linking agencies, launch pads, regions, categories, eras, and operational statuses. Comparing figures across groups highlights how latitude, propellant chemistry, funding horizons, and reusability philosophies shape orbital mass fractions and mission reliability over seven decades of spaceflight.`
  );

  return paragraphs;
}

export function buildListEditorial(list: ListDef, items: Rocket[]): {
  paragraphs: string[];
  faqs: Array<{ q: string; a: string }>;
} {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const countriesList = Array.from(new Set(items.map((r) => r.country_name)));
  const categoriesList = Array.from(new Set(items.map((r) => r.category_name)));

  const paragraphs = [
    `${list.description} Across this curated top ten selection, entries span ${countriesList.length} ${countriesList.length === 1 ? 'program nation' : 'nations/blocs'} (${countriesList.join(', ')}) and ${categoriesList.length} vehicle ${categoriesList.length === 1 ? 'class' : 'classes'}, representing ${stats.totalMissions.toLocaleString('en-US')} cumulative flights and missions.`,
    `${top ? `${top.name} (${top.agency_short}, ${top.country_name}) ranks #1 at ${list.getMetric(top)}, ` : ''}${second ? `followed closely by ${second.name} (${second.agency_short}) at ${list.getMetric(second)}. ` : ''}Comparing leaders side by side clarifies how propulsion trades—like dense kerosene thrust versus high-Isp liquid hydrogen or rapid methalox reuse—dictate mission capabilities across decades of orbital engineering.`,
    `All figures draw directly from the normalized Rockets & Spacecraft Index SQLite build (${dataset.counts.rockets} total entries across ${dataset.counts.countries} nations and ${dataset.counts.launchSites} global launch sites). Use the interactive Compare tool or Payload Calculator to test how individual vehicles match specific orbital insertion targets.`,
  ];

  const faqs = [
    {
      q: `Which vehicle leads the ${list.title} ranking?`,
      a: top
        ? `${top.name} (${top.agency_name}, ${top.first_flight_year}) holds the #1 rank with ${list.getMetric(top)}.`
        : 'No matching vehicles were found.',
    },
    {
      q: `How are entries selected for ${list.title}?`,
      a: `${list.description} Sorting is performed deterministically over validated SQLite columns with ties broken by curated index rank.`,
    },
    {
      q: `Which nations appear in this Top 10 list?`,
      a: `This ranking features spaceflight systems from ${countriesList.join(', ')}.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How are vehicles and spacecraft organized in Rockets & Spacecraft Index?',
    a: 'Every entry is normalized across 8 categories (Heavy/Super-Heavy Launchers, Medium Launchers, Small Launchers, Crew Spacecraft, Space Stations, Deep-Space Probes, Space Telescopes, and Planetary Rovers & Landers), 8 regions, 6 spaceflight eras, 5 operational statuses, 24 agencies, 14 nations/blocs, and 21 launch sites.',
  },
  {
    q: 'How does the Payload Calculator match rockets to my target orbit?',
    a: 'Select an orbit regime (LEO, GTO, TLI, or Mars) and adjust the payload mass slider in kilograms. The calculator filters all rockets with rated capacity at or above your payload mass and displays exact utilization percentages so you can identify the lightest capable launcher as well as heavy-lift margin.',
  },
  {
    q: 'What benchmarks appear in the True-Scale Height Lineup?',
    a: 'Every vehicle is scaled linearly in meters beside four universal visual anchors: a standard School Bus (12 m), the Statue of Liberty (93 m), NASA’s Saturn V (110.6 m), and SpaceX’s Starship stack (121.3 m).',
  },
  {
    q: 'Why do mission counts and payload specs sometimes differ across sources?',
    a: 'Payload capacities vary significantly depending on expendable versus reusable flight modes, orbital inclination, and booster count (for example A62 vs A64 or Atlas V 401 vs 551). This index reports peak published reference ratings and notes configuration trade-offs inside each vehicle dossier.',
  },
];
