import type { AdminError, ApiError, SocketError } from '@lunchrad/shared';
import type { AdminFailureCode } from '../core/admin-api';
import type { FinishReason } from '../core/room-connection';

/**
 * All user-facing text in one place. The app is Dutch-only; keeping strings
 * here means copy can be fixed without touching component logic.
 */
export const nl = {
  appName: 'Lunchrad',
  tagline: 'Waar gaan we lunchen?',

  display: {
    joinAsScreenLabel: 'Meedoen als groot scherm (alleen de kamercode is nodig)',
    lobbyTitle: 'Doe mee',
    scan: 'Scan de code of ga naar',
    onWheel: 'Op het rad',
    joined: (n: number) => (n === 1 ? '1 persoon doet mee' : `${n} personen doen mee`),
    nobodyYet: 'Nog niemand. Scan de QR-code!',
    waiting: 'Wachten op de host…',
    spinning: 'Het rad draait…',
    candidate: 'Het rad koos',
    voteTitle: 'Opnieuw draaien?',
    voteHint: 'Stem op je telefoon.',
    voteTally: (yes: number, needs: number) => `${yes} van de ${needs} ja-stemmen`,
    final: 'We gaan naar',
    closesIn: (minutes: number) =>
      minutes <= 1 ? 'De kamer sluit binnen een minuut' : `De kamer sluit over ${minutes} minuten`,
    boosts: (n: number) => (n === 1 ? '1 boost' : `${n} boosts`),
    fullscreen: 'Volledig scherm',
    noToken: 'Deze kamer bestaat niet (meer). Controleer de code.',
    closed: 'De kamer is gesloten.',
    replaced:
      'Dit scherm is vervangen door een nieuwer groot scherm. Herlaad om opnieuw mee te kijken.',
    home: 'Naar het begin',
  },

  stats: {
    title: 'Eerdere lunches',
    link: 'Eerdere lunches bekijken',
    back: 'Terug',
    loading: 'Laden…',
    empty: 'Nog geen lunches. Na de eerste uitslag staat hier waar jullie heen gingen.',
    summary: (total: number, since: string) =>
      `${total === 1 ? '1 lunch' : `${total} lunches`} sinds ${since}.`,
    top: 'Vaakst gekozen',
    recent: 'Laatste keuzes',
    times: (n: number) => (n === 1 ? '1 keer' : `${n} keer`),
    last: (when: string) => `Laatst op ${when}`,
    newPlace: 'nieuwe plek',
  },

  saveToList: {
    title: 'Opslaan in lijst',
    back: 'Terug naar de kamer',
    intro:
      'Kies in welke lijsten dit restaurant staat. Nieuwe kamers beginnen met de gekozen lijst.',
    loading: 'Lijsten laden…',
    count: (n: number) => (n === 1 ? '1 restaurant' : `${n} restaurants`),
    save: 'Opslaan',
    saved: (name: string, lists: number) =>
      lists === 0
        ? `${name} staat in geen enkele lijst`
        : `${name} opgeslagen in ${lists === 1 ? '1 lijst' : `${lists} lijsten`}`,
  },

  theme: {
    short: 'Thema',
    names: { system: 'automatisch', light: 'licht', dark: 'donker' },
    label: (current: string) => `Thema: ${current}. Tik om te wisselen.`,
  },

  app: {
    offline: 'Geen internet. Lunchrad werkt weer zodra je verbinding hebt.',
    updateReady: 'Er is een nieuwe versie van Lunchrad.',
    reload: 'Vernieuwen',
  },

  teamKey: {
    title: 'Teamcode',
    intro:
      'Vul de teamcode in die je van je team hebt gekregen. Dit hoeft maar één keer op dit apparaat.',
    label: 'Teamcode',
    submit: 'Doorgaan',
  },

  create: {
    title: 'Nieuwe kamer',
    intro: 'Jij wordt de host: jij laat het rad draaien.',
    submit: 'Kamer maken',
    presetLabel: 'Restaurantlijst',
    presetHint: 'Waar het rad mee begint. In de kamer kan iedereen er nog restaurants bij zetten.',
    presetOption: (name: string, count: number) =>
      `${name} (${count === 1 ? '1 restaurant' : `${count} restaurants`})`,
    botCheckLoading: 'Controle laden…',
    botCheckFailed: 'De controle kon niet laden. Herlaad de pagina en probeer het opnieuw.',
    botCheckWaiting: 'Wacht tot de controle hierboven klaar is.',
  },

  join: {
    title: 'Meedoen',
    intro: 'Heb je een code gekregen? Vul hem hier in.',
    codeLabel: 'Kamercode',
    codeHint: '6 tekens, bijvoorbeeld K7Q4M0',
    submit: 'Meedoen',
    invalidCode: 'Een kamercode heeft 6 letters en cijfers.',
    joinRoomTitle: (code: string) => `Meedoen met kamer ${code}`,
  },

  /** The popup for a room someone just made. */
  invite: {
    question: (host: string) => `Wil je meedoen met de kamer van ${host}?`,
    list: (name: string) => `Lijst: ${name}`,
    people: (count: number) => (count === 1 ? '1 persoon' : `${count} personen`),
    yes: 'Ja, meedoen',
    no: 'Nee',
  },

  openRooms: {
    title: 'Open kamers',
    intro: 'Doe mee zonder code.',
    host: (name: string) => `Kamer van ${name}`,
    detail: (list: string | null, people: number, minutes: number, phase: string | null) =>
      [
        list,
        people === 1 ? '1 persoon' : `${people} personen`,
        phase ?? (minutes < 1 ? 'net gemaakt' : `${minutes} min geleden gemaakt`),
      ]
        .filter(Boolean)
        .join(', '),
    phase: {
      lobby: null,
      spinning: 'het rad draait',
      voting: 'er wordt gestemd',
    } as Record<string, string | null>,
    join: 'Meedoen',
    joinLabel: (host: string) => `Meedoen met de kamer van ${host}`,
    back: 'Terug',
    backLabel: (host: string) => `Terug naar de kamer van ${host}`,
  },

  nameLabel: 'Je naam',
  nameHint: 'Zo zien de anderen je. Maximaal 20 tekens.',

  room: {
    codeLabel: 'Kamercode',
    heading: (code: string) => `Kamer ${code}`,
    share: 'Delen',
    copied: 'Link gekopieerd',
    sound: 'Geluid',
    showQr: 'QR-code tonen',
    hideQr: 'QR-code verbergen',
    qrAlt: (code: string) => `QR-code om mee te doen met kamer ${code}`,
    shareText: (code: string) => `Doe mee met de lunchkeuze: kamer ${code}`,
    closesIn: (minutes: number) =>
      minutes <= 1 ? 'Sluit binnen een minuut' : `Sluit over ${minutes} minuten`,
    participants: (count: number) => (count === 1 ? '1 persoon' : `${count} personen`),
    peopleTab: (count: number) => `Personen (${count})`,
    tabsLabel: 'Kamer',
    host: 'host',
    you: 'jij',
    offline: 'niet verbonden',
    makeHost: (name: string) => `Maak ${name} host`,
    makeHostShort: 'Maak host',
    remove: (name: string) => `Verwijder ${name}`,
    removeShort: 'Verwijder',
    confirmRemove: (name: string) => `${name} uit de kamer verwijderen?`,
    confirmEnd: 'De kamer sluiten voor iedereen?',
    confirmLeave: 'De kamer verlaten?',
    end: 'Kamer sluiten',
    leave: 'Kamer verlaten',
    connecting: 'Verbinden…',
    reconnecting: 'Verbinding kwijt. Opnieuw verbinden…',
  },

  restaurants: {
    title: (count: number) => (count === 1 ? '1 restaurant' : `${count} restaurants`),
    empty: 'Nog geen restaurants. Voeg de eerste toe.',
    categoriesLabel: 'Soort eten',
    add: 'Restaurant toevoegen',
    full: 'Het rad is vol: maximaal 30 restaurants.',
    odds: (slices: number, total: number) => `${slices}/${total}`,
    percent: (slices: number, total: number) => `${Math.round((slices / total) * 100)}%`,
    oddsLabel: (slices: number, total: number) =>
      `${Math.round((slices / total) * 100)} procent kans: ${slices} van de ${total} vakken op het rad`,
    boostedBy: (names: string[]) => `Boost van ${names.join(', ')}`,
    boost: 'Boost',
    boosted: 'Geboost',
    boostLabel: (name: string) => `Boost ${name}`,
    unboostLabel: (name: string) => `Boost voor ${name} weghalen`,
    maps: (name: string) => `${name} openen in Google Maps`,
    mapsShort: 'Google Maps',
    removeShort: 'Verwijderen',
    details: (name: string) => `${name}: details tonen of verbergen`,
    noBoosts: 'Nog geen boosts.',
    tab: (count: number) => `Restaurants (${count})`,
    remove: (name: string) => `${name} verwijderen`,
    confirmRemove: (name: string) => `${name} van het rad halen?`,
    howBoostWorks: 'Een boost geeft een restaurant een extra vak op het rad. Je hebt er één.',
    locked: 'Het rad is gedraaid: de lijst en de boosts zitten op slot.',
    saveToList: 'Opslaan in lijst',
    saveToListLabel: (name: string) => `${name} opslaan in een lijst`,
    newPlace: {
      label: 'Nieuwe plekken voorrang',
      hint: 'Restaurants waar jullie nog nooit zijn uitgekomen krijgen een extra vak op het rad.',
      on: 'Nieuwe plekken krijgen voorrang: een extra vak voor elk restaurant waar jullie nog nooit zijn geweest.',
      tag: 'nieuw',
    },
    dialog: {
      title: 'Restaurant toevoegen',
      name: 'Naam',
      nameHint: 'Verplicht, maximaal 40 tekens',
      category: 'Soort eten',
      categoryHint: 'Optioneel. Meerdere? Scheid ze met een komma: Koreaans, Broodjes',
      maps: 'Google Maps-link',
      mapsHint: 'Optioneel. Alleen links naar Google Maps.',
      submit: 'Toevoegen',
      cancel: 'Annuleren',
    },
    categories: [
      'Broodjes',
      'Koreaans',
      'Burgers',
      'Chinees',
      'Indiaas',
      'Italiaans',
      'Japans',
      'Mexicaans',
      'Pizza',
      'Salades',
      'Snackbar',
      'Surinaams',
      'Thais',
      'Turks',
      'Vietnamees',
    ],
  },

  reel: {
    open: 'Naar het rad',
    openResult: 'Uitslag bekijken',
    back: 'Terug naar de lijst',
    title: 'Het rad',
    lever: 'Trek aan de hendel om te draaien',
    onlyHost: 'Alleen de host kan aan de hendel trekken.',
    needTwo: 'Er moeten minstens 2 restaurants op het rad staan.',
    waiting: 'Wacht tot de host aan de hendel trekt.',
    spinning: 'Het rad draait…',
    landed: (name: string) => `Het rad koos ${name}`,
    resultTitle: 'We gaan naar',
    candidateTitle: 'Het rad koos',
    openVote: 'Stemmen',
    finalBar: 'Dit is de keuze.',
    final: 'Dit is de keuze. De kamer sluit over 5 minuten.',
    maps: 'Route in Google Maps',
    hostHint: 'Trek aan de hendel. Boosts en de lijst gaan dan op slot.',
  },

  vote: {
    question: 'Opnieuw draaien?',
    barText: 'Stem: opnieuw draaien of niet?',
    timeLeftLabel: 'Tijd om te stemmen',
    secondsLeft: (s: number) => (s === 1 ? 'Nog 1 seconde' : `Nog ${s} seconden`),
    tally: (yes: number, needs: number) => `${yes} van de ${needs} ja-stemmen die nodig zijn`,
    yes: 'Ja, opnieuw',
    no: 'Nee, dit wordt het',
    rules: (left: number) =>
      `Meer dan de helft ja: dit restaurant gaat van het rad en het draait opnieuw. Niet stemmen telt als nee. ${
        left === 1
          ? 'Dit is de laatste keer dat opnieuw draaien kan.'
          : `Nog ${left} keer mogelijk.`
      }`,
    notEligible: 'Je was er niet bij toen het rad stopte, dus je stemt deze keer niet mee.',
  },

  toasts: {
    youAreHost: 'Jij bent nu de host',
    newPlaceOn: 'De host geeft nieuwe plekken voorrang',
    newPlaceOff: 'Nieuwe plekken krijgen geen voorrang meer',
    newHost: (name: string) => `${name} is nu de host`,
    kicked: (name: string) => `${name} is uit de kamer verwijderd`,
    closingSoon: 'De kamer sluit over 5 minuten',
    spinStarted: 'Het rad draait!',
    boosted: (who: string, where: string) => `${who} boost ${where}`,
    boostMoved: (who: string, where: string) => `${who} boost nu ${where}`,
    manyBoosts: (count: number) => `${count} nieuwe boosts`,
    added: (who: string, what: string) => `${who} heeft ${what} toegevoegd`,
    manyAdded: (count: number) => `${count} restaurants toegevoegd`,
    removed: (what: string) => `${what} is van het rad gehaald`,
    removedByHost: (what: string) => `De host heeft ${what} van het rad gehaald`,
    respin: (what: string) => `Opnieuw! ${what} is van het rad gehaald`,
    noRespin: (yes: number, eligible: number) =>
      yes === 0
        ? 'Niemand wilde opnieuw draaien: de keuze blijft staan'
        : `${yes} van de ${eligible} wilden opnieuw draaien: niet genoeg, de keuze blijft staan`,
    yourBoostGone: (what: string) => `Je boost is weg: ${what} is van het rad gehaald`,
  },

  finished: {
    title: 'Kamer gesloten',
    reasons: {
      ended: 'De host heeft de kamer gesloten.',
      expired: 'De kamer is na 30 minuten automatisch gesloten.',
      empty: 'De kamer is gesloten omdat er niemand meer was.',
      finished: 'Jullie hebben gekozen. De kamer is 5 minuten na de uitslag gesloten.',
      closed_by_admin: 'De beheerder heeft de kamer gesloten.',
      kicked: 'De host heeft je uit de kamer verwijderd.',
      left: 'Je hebt de kamer verlaten.',
      gone: 'Deze kamer bestaat niet meer.',
    } satisfies Record<FinishReason, string>,
    home: 'Naar het begin',
  },

  admin: {
    title: 'Beheer',
    entry: 'Beheer (alleen voor beheerders)',
    signedInAs: (email: string) => `Ingelogd als ${email}`,
    toApp: 'Naar Lunchrad',
    tabsLabel: 'Beheer',
    loading: 'Laden…',
    saved: 'Opgeslagen',
    tabs: {
      restaurants: 'Restaurants',
      presets: 'Lijsten',
      rooms: 'Kamers',
      history: 'Lunches',
      teamKey: 'Teamcode',
      audit: 'Logboek',
    },
    restaurants: {
      intro:
        'Alle restaurants die in een lijst kunnen staan. Een wijziging geldt voor nieuwe kamers; open kamers houden hun eigen kopie.',
      add: 'Restaurant toevoegen',
      edit: 'Bewerken',
      editLabel: (name: string) => `${name} bewerken`,
      editTitle: 'Restaurant bewerken',
      save: 'Opslaan',
      remove: 'Verwijderen',
      removeLabel: (name: string) => `${name} verwijderen`,
      confirmRemove: (name: string, lists: number) =>
        lists === 0
          ? `${name} verwijderen?`
          : `${name} verwijderen? Het staat in ${lists === 1 ? '1 lijst' : `${lists} lijsten`} en verdwijnt daar ook uit.`,
      inLists: (count: number) =>
        count === 0 ? 'In geen enkele lijst' : count === 1 ? 'In 1 lijst' : `In ${count} lijsten`,
      empty: 'Nog geen restaurants.',
      added: (name: string) => `${name} toegevoegd`,
      removed: (name: string) => `${name} verwijderd`,
    },
    presets: {
      intro:
        'Een kamer begint met één lijst. De standaardlijst is voorgekozen; de host kan een andere kiezen.',
      newLabel: 'Nieuwe lijst',
      add: 'Lijst maken',
      default: 'standaard',
      makeDefault: 'Maak standaard',
      rename: 'Hernoemen',
      renamePrompt: 'Nieuwe naam voor de lijst',
      remove: 'Verwijderen',
      confirmRemove: (name: string) =>
        `De lijst ${name} verwijderen? De restaurants blijven bestaan.`,
      count: (n: number) => (n === 1 ? '1 restaurant' : `${n} restaurants`),
      choose: 'Restaurants kiezen',
      chooseLabel: (name: string) => `Restaurants in ${name} kiezen`,
      saveChoice: 'Lijst opslaan',
      cancel: 'Annuleren',
      max: (n: number) => `Maximaal ${n} restaurants per lijst.`,
      selected: (n: number, max: number) => `${n} van maximaal ${max} gekozen`,
    },
    rooms: {
      intro: 'Kamers die nu open zijn. Sluiten werkt direct voor iedereen in de kamer.',
      refresh: 'Vernieuwen',
      empty: 'Er is nu geen kamer open.',
      close: 'Sluiten',
      closeLabel: (code: string) => `Kamer ${code} sluiten`,
      confirmClose: (code: string) => `Kamer ${code} nu sluiten voor iedereen?`,
      people: (connected: number, total: number) => `${connected} van ${total} verbonden`,
      phase: {
        lobby: 'Kiezen',
        spinning: 'Rad draait',
        voting: 'Stemmen',
        result: 'Uitslag',
      },
      closesIn: (minutes: number) => `sluit over ${minutes} min`,
      closed: (code: string) => `Kamer ${code} gesloten`,
      host: (name: string, list: string | null) =>
        list ? `Van ${name}, lijst ${list}` : `Van ${name}`,
      announce: 'Open kamers aankondigen',
      announceHint:
        'Wie de site opent, krijgt een melding om mee te doen met een kamer die net is gemaakt, en ziet de open kamers op het beginscherm. Dan hoeft niemand een code te delen. Iedereen met de teamcode ziet de kamers.',
      announceOn: 'Open kamers worden aangekondigd',
      announceOff: 'Open kamers worden niet meer aangekondigd',
    },
    history: {
      intro:
        'Waar het team uitkwam. Dit staat bij "Eerdere lunches" en bepaalt welke restaurants nieuw zijn. Alleen restaurant en tijd, nooit wie er meedeed.',
      empty: 'Nog geen lunches.',
      remove: 'Verwijderen',
      removeLabel: (name: string, when: string) => `${name} van ${when} verwijderen`,
      confirmRemove: (name: string, when: string) =>
        `${name} van ${when} uit de geschiedenis halen?`,
      removed: 'Verwijderd',
      clear: 'Alles wissen',
      confirmClear:
        'De hele geschiedenis wissen? Alle restaurants tellen daarna weer als nieuw. Dit kan niet ongedaan worden.',
      cleared: 'Geschiedenis gewist',
      more: 'Meer laden',
    },
    teamKey: {
      intro:
        'Iedereen vult de teamcode één keer in op een apparaat. Maak een nieuwe als iemand het team verlaat of als de code is uitgelekt.',
      fromSecret: 'De teamcode komt nu uit de instelling TEAM_KEY bij Cloudflare.',
      rotatedAt: (when: string, by: string) => `Laatst vernieuwd op ${when} door ${by}.`,
      rotate: 'Willekeurige teamcode maken',
      ownLabel: 'Eigen teamcode',
      ownHint:
        'Minstens 12 tekens, bijvoorbeeld een paar woorden: kroket fiets wolk zeven. Hoofdletters maken niet uit.',
      setOwn: 'Deze teamcode instellen',
      or: 'Of laat Lunchrad een sterke code kiezen:',
      confirmOwn:
        'Deze teamcode instellen? Alle apparaten moeten daarna de nieuwe code invullen. Open kamers lopen gewoon door.',
      confirmRotate:
        'Een nieuwe teamcode maken? Alle apparaten moeten daarna de nieuwe code invullen. Open kamers lopen gewoon door.',
      newKey: 'De nieuwe teamcode',
      showOnce: 'Deze code wordt maar één keer getoond. Deel hem nu met je team.',
      copy: 'Kopiëren',
      copied: 'Gekopieerd',
    },
    audit: {
      intro: 'Elke wijziging in het beheer, nieuwste eerst.',
      more: 'Meer laden',
      empty: 'Nog niets gewijzigd.',
      entity: {
        restaurant: 'Restaurant',
        preset: 'Lijst',
        room: 'Kamer',
        team_key: 'Teamcode',
        history: 'Lunch',
        setting: 'Instelling',
      } as Record<string, string>,
      action: {
        create: 'toegevoegd',
        update: 'bewerkt',
        delete: 'verwijderd',
        rename: 'hernoemd',
        set_restaurants: 'restaurants gewijzigd',
        make_default: 'standaard gemaakt',
        close: 'gesloten',
        rotate: 'vernieuwd',
        save_from_room: 'opgeslagen vanuit een kamer',
        clear: 'alles gewist',
        enable: 'aangezet',
        disable: 'uitgezet',
      } as Record<string, string>,
    },
    errors: {
      unauthorized: 'Je bent niet (meer) ingelogd voor het beheer.',
      forbidden: 'Dit verzoek is geweigerd. Herlaad de pagina.',
      not_configured:
        'Het beheer is nog niet ingesteld. Zet ACCESS_TEAM_DOMAIN, ACCESS_AUD en ADMIN_EMAILS bij de Worker.',
      bad_request: 'Er klopt iets niet aan het verzoek. Herlaad de pagina.',
      not_found: 'Dat bestaat niet meer. Herlaad de pagina.',
      invalid_restaurant: 'Gebruik 1 tot 40 letters, cijfers of leestekens voor de naam.',
      invalid_category:
        'Gebruik maximaal 3 soorten eten van elk 30 letters, cijfers of leestekens, gescheiden door een komma.',
      invalid_maps_url: 'Alleen links naar Google Maps zijn toegestaan.',
      restaurant_exists: 'Er is al een restaurant met die naam.',
      catalogue_full: 'Er kunnen maximaal 300 restaurants in het beheer.',
      invalid_preset_name:
        'Gebruik 1 tot 40 letters, cijfers of leestekens voor de naam van de lijst.',
      preset_exists: 'Er is al een lijst met die naam.',
      too_many_presets: 'Er kunnen maximaal 30 lijsten zijn.',
      too_many_restaurants: 'Er kunnen maximaal 30 restaurants in een lijst.',
      default_preset: 'De standaardlijst kan niet weg. Maak eerst een andere lijst standaard.',
      weak_team_key:
        'Te zwak: gebruik 12 tot 64 tekens met minstens 6 verschillende tekens, en niet alleen cijfers.',
      server_error: 'Er ging iets mis. Probeer het opnieuw.',
      network: 'Geen verbinding. Controleer je internet en probeer het opnieuw.',
      login: 'Je sessie voor het beheer is verlopen.',
    } satisfies Record<AdminError | AdminFailureCode, string>,
    loginAgain: 'Opnieuw inloggen',
  },

  errors: {
    bad_request: 'Er klopt iets niet aan het verzoek. Herlaad de pagina en probeer het opnieuw.',
    unauthorized: 'Vul de teamcode opnieuw in.',
    wrong_team_key: 'Die teamcode klopt niet.',
    rate_limited: 'Te veel pogingen. Wacht een minuut en probeer het opnieuw.',
    bot_check_failed: 'De controle is mislukt. Probeer het opnieuw.',
    invalid_name: 'Gebruik 1 tot 20 letters, cijfers of spaties.',
    name_taken: 'Iemand in deze kamer heeft die naam al. Kies een andere.',
    room_full: 'Deze kamer is vol (maximaal 20 personen).',
    room_not_found: 'Deze kamer bestaat niet (meer). Controleer de code.',
    preset_not_found: 'Die restaurantlijst bestaat niet meer. Kies een andere.',
    not_found: 'Niet gevonden.',
    not_configured: 'Lunchrad is nog niet klaar voor gebruik. Laat de beheerder het instellen.',
    server_error: 'Er ging iets mis. Probeer het opnieuw.',
    network: 'Geen verbinding. Controleer je internet en probeer het opnieuw.',
  } satisfies Record<ApiError | 'network', string>,

  socketErrors: {
    bad_message: 'Er ging iets mis. Herlaad de pagina.',
    unauthorized: 'Je bent niet (meer) in deze kamer.',
    not_host: 'Alleen de host kan dat.',
    unknown_participant: 'Die persoon is niet (meer) in de kamer.',
    not_connected: 'Die persoon is nu niet verbonden.',
    rate_limited: 'Rustig aan: wacht even en probeer het opnieuw.',
    invalid_restaurant: 'Gebruik 1 tot 40 letters, cijfers of leestekens voor de naam.',
    invalid_category:
      'Gebruik maximaal 3 soorten eten van elk 30 letters, cijfers of leestekens, gescheiden door een komma.',
    invalid_maps_url: 'Alleen links naar Google Maps zijn toegestaan.',
    restaurant_exists: 'Dat restaurant staat al op het rad.',
    too_many_restaurants: 'Het rad is vol: maximaal 30 restaurants.',
    unknown_restaurant: 'Dat restaurant staat niet meer op het rad.',
    not_allowed: 'Alleen de host of wie het heeft toegevoegd kan dit weghalen.',
    locked: 'Het rad draait of heeft gekozen: de lijst en boosts zitten op slot.',
    not_enough_restaurants: 'Er moeten minstens 2 restaurants op het rad staan.',
    no_vote: 'Er loopt nu geen stemming.',
    not_eligible: 'Je stemt deze keer niet mee: je was er niet bij toen het rad stopte.',
  } satisfies Record<SocketError, string>,
} as const;
