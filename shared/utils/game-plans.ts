/**
 * The Personal Game Plan guides: posts saved from X, each turned into steps to
 * carry out in real life. The wording is ours; `source` credits the post.
 *
 * Progress is stored per step under `<plan slug>.<step key>`, so a step can be
 * reworded freely, but renaming a key orphans what was saved for it.
 */
export interface GamePlanStep {
  key: string
  title: string
  /** When to do it and how long it takes. */
  when: string
  actions: string[]
  doneWhen: string
  /** A question answered in writing on the step itself. */
  write?: string
  /** Something to put into the planner with one click. */
  add?: { kind: 'task' | 'routine'; text: string }
}

export interface GamePlan {
  slug: string
  title: string
  promise: string
  duration: string
  source: { author: string; handle: string; url: string; title: string }
  /** The post's ideas, summed up. */
  ideas: { name: string; gist: string }[]
  /** Where the post oversells, or what the evidence actually supports. */
  realityCheck: string
  steps: GamePlanStep[]
}

/** In the order suggested for working through them. */
export const GAME_PLANS: GamePlan[] = [
  {
    slug: 'delete-old-behaviour',
    title: 'Zamenjaj staro vedenje',
    promise: 'Spremeni eno samodejno reakcijo tako, da si daješ majhne, ponavljajoče se dokaze, da zdaj ravnaš drugače.',
    duration: '5 minut na dan, približno 10 tednov',
    source: {
      author: 'charu',
      handle: '@charureadss',
      url: 'https://x.com/charureadss/status/2131328156506218994',
      title: 'How to delete an old behaviour'
    },
    ideas: [
      { name: 'Možgani napovedujejo', gist: 'Pričakujejo, da se boš odzval/-a kot običajno, in to reakcijo pripravijo vnaprej.' },
      { name: 'Napaka v napovedi', gist: 'Pričakovanje se posodobi šele, ko narediš nekaj drugega od pričakovanega.' },
      { name: 'Majhna nasprotja', gist: 'Drobno drugačno dejanje je lažje sprejeti kot povsem novo osebnost.' },
      { name: 'Ponavljajoči se dokazi', gist: 'Ena izjema ne dokaže ničesar, veliko izjem pa spremeni, kako vidiš sebe.' }
    ],
    realityCheck:
      'Učenje iz napak v napovedi je dobro podprto, »brisanje« vedenja pa ne. Stara navada ostane, nova jo preglasi. V najbolj znani raziskavi o navadah je bila mediana 66 dni, razpon pa od 18 do 254, zato napredek meri v mesecih.',
    steps: [
      {
        key: 'pick',
        title: 'Izberi eno vedenje in ujemi sprožilec',
        when: 'Danes · 10 min',
        actions: [
          'Izberi samo eno vedenje, tisto, ki te trenutno največ stane.',
          'Opiši ga, kot bi ga videla kamera: »Telefon odprem v minuti, ko se usedem«, ne »Len/-a sem«.',
          'Zapiši, kaj je tik pred tem: kraj, ura, občutek, oseba.'
        ],
        doneWhen: 'Znaš dokončati stavek »Ko se zgodi ___, samodejno ___«.',
        write: 'Ko se zgodi ___, samodejno ___.'
      },
      {
        key: 'baseline',
        title: 'Tri dni ga štej, ne da bi ga spreminjal/-a',
        when: '1.–3. dan · vsakič nekaj sekund',
        actions: [
          'Vsakič, ko se zgodi, naredi črtico v zapisek.',
          'Ob črtici zapiši uro. Pokazali se bosta dve ali tri skupine.'
        ],
        doneWhen: 'Za vsak dan imaš število, s katerim lahko pozneje primerjaš.',
        write: 'Kolikokrat na dan in kdaj največkrat?'
      },
      {
        key: 'contradiction',
        title: 'Oblikuj dvominutno nasprotje',
        when: '4. dan · 10 min',
        actions: [
          'Izberi dejanje, ki ga stari jaz ne bi naredil, dovolj majhno tudi za tvoj najslabši dan.',
          'Na sestankih molčiš: povej en stavek. Izpuščaš vadbo: pet minut. Segaš po telefonu: en globok vdih, nato tri vrstice prave naloge.',
          'Zapiši ga kot načrt »če – potem«, vezan na sprožilec iz prvega koraka.'
        ],
        doneWhen: 'Načrt se glasi »Ko ___, bom ___« in dejanje traja manj kot dve minuti.',
        write: 'Ko ___, bom namesto tega ___.'
      },
      {
        key: 'environment',
        title: 'Oteži staro pot',
        when: '4. dan · 15 min',
        actions: [
          'Staremu vedenju dodaj ovire: druga soba, odjava, odstranjena aplikacija, ni v hiši.',
          'Novemu ovire odstrani: copati pri vratih, dokument že odprt.',
          'Danes spremeni vsaj eno fizično stvar, da ni vse odvisno od volje.'
        ],
        doneWhen: 'Staro vedenje potrebuje vsaj 20 sekund več za začetek.',
        add: { kind: 'task', text: 'Prestavi eno stvar, da se stara navada težje začne' }
      },
      {
        key: 'vote',
        title: 'Vsak dan oddaj en glas',
        when: 'Vsak dan od 5. dne · 2 min',
        actions: [
          'Ko se pojavi sprožilec, naredi majhno dejanje.',
          'Takoj zatem povej, kaj to dokazuje: »Sem oseba, ki pove svoje mnenje.«',
          'Si izpustil/-a dan? Naredi naslednji dan. En izpuščen dan skoraj ne šteje, dva zapored pa začneta nov vzorec.'
        ],
        doneWhen: 'Je v tvoji dnevni rutini in odkljukano v 12 od prvih 14 dni.',
        add: { kind: 'routine', text: 'En glas za novi jaz: moje dvominutno nasprotje' }
      },
      {
        key: 'grow',
        title: 'Povečaj šele, ko postane dolgočasno',
        when: 'Vsako drugo nedeljo · 10 min',
        actions: [
          'En dan spet štej in primerjaj z izhodiščem.',
          'Če je majhna različica samodejna, jo povečaj za približno četrtino. Če ni, jo ohrani ali zmanjšaj.'
        ],
        doneWhen: 'Trikrat si pregledal/-a napredek, s številkami.',
        write: 'Izhodišče, število zdaj in kaj spremenim naprej.'
      },
      {
        key: 'identity',
        title: 'Preveri dokaze',
        when: '10. teden · 15 min',
        actions: [
          'Naštej pet situacij, v katerih si ravnal/-a kot nova različica sebe.',
          'Vprašaj nekoga, ki te pogosto vidi, ali je kaj opazil.',
          'Odloči se: ohrani, kot je, ali izberi naslednje vedenje.'
        ],
        doneWhen: 'Imaš pet konkretnih primerov, ne občutka.',
        write: 'Petkrat sem ravnal/-a drugače:'
      }
    ]
  },
  {
    slug: 'high-performance-day',
    title: 'Izpelji dan visoke učinkovitosti',
    promise: 'Dan uredi po tem, kako deluje pozornost: ena težka stvar, malo prekinitev, pravi odmori in viden napredek.',
    duration: '2 tedna priprave, nato tvoj običajni dan',
    source: {
      author: 'The Preserver',
      handle: '@ThePreserverofU',
      url: 'https://x.com/ThePreserverofU/status/2131439369127170500',
      title: '5 theories high performers secretly follow'
    },
    ideas: [
      { name: 'Zanos (flow)', gist: 'Popolna zatopljenost pride, ko je izziv malo nad tvojim trenutnim znanjem.' },
      { name: 'Ultradiani ritmi', gist: 'Pozornost niha, zato delaj v blokih in med njimi počivaj.' },
      { name: 'Yerkes–Dodson', gist: 'Premalo pritiska te dolgočasi, preveč te preplavi.' },
      { name: 'Načelo napredka', gist: 'Že majhen premik pri smiselnem delu je močna motivacija.' },
      { name: 'Kognitivna obremenitev', gist: 'V mislih držiš le približno štiri stvari, vsak preklop pa te nekaj stane.' }
    ],
    realityCheck:
      'Smer je prava, številke manj. »500 % večja produktivnost v zanosu« izvira iz samoocen vodilnih, ne iz poskusa. Stalni 90-minutni cikel je domneva, Yerkes in Dodson pa sta leta 1908 preizkušala miši. 90 minut vzemi za izhodišče in ga prilagodi svojemu dnevniku.',
    steps: [
      {
        key: 'energy',
        title: 'Poišči svoje najboljše ure',
        when: '5 delovnih dni · 1 min na dve uri',
        actions: [
          'Ob 8., 10., 12., 14., 16. in 18. uri oceni svojo zbranost od 1 do 5.',
          'Obkroži dveurno okno z najboljšim povprečjem. Pri mnogih je to dopoldne, a zaupaj svojim zapisom.'
        ],
        doneWhen: 'Znaš povedati, kateri sta tvoji najboljši dve uri.',
        write: 'Moji najboljši dve uri sta:'
      },
      {
        key: 'block',
        title: 'Zaščiti en poglobljen blok',
        when: 'Od naslednjega ponedeljka · 60–90 min',
        actions: [
          'Najboljše okno v koledarju označi kot zasedeno, pet dni zapored.',
          'Telefon v drugi sobi, obvestila izklopljena, odprto eno okno.',
          'Ljudem, ki te običajno prekinjajo, povej, kdaj boš spet na voljo.'
        ],
        doneWhen: 'Štirje od petih blokov so minili brez odprtega sporočila.',
        add: { kind: 'routine', text: 'En blok poglobljenega dela v mojih najboljših urah, telefon v drugi sobi' }
      },
      {
        key: 'one-thing',
        title: 'Eno nalogo izberi že zvečer',
        when: 'Vsak večer · 5 min',
        actions: [
          'Zapiši en rezultat bloka z glagolom in ciljno črto: »Pošlji osnutek«, ne »delaj na osnutku«.',
          'Zraven zapiši prvo fizično dejanje.',
          'Vse ostalo iz glave prestavi med Naloge.'
        ],
        doneWhen: 'Blok začneš, ne da bi se moral/-a o čemerkoli odločati.',
        add: { kind: 'routine', text: 'Zvečer: zapiši en rezultat za jutri in prvo dejanje' }
      },
      {
        key: 'challenge',
        title: 'Prilagodi težavnost',
        when: 'Začetek vsakega bloka · 1 min',
        actions: [
          'Ti je dolgčas? Dodaj krajši rok, višje merilo ali težjo različico.',
          'Čutiš tesnobo? Nalogo skrči na 20-minutni kos ali najprej poišči zgled.',
          'Ciljaj na »To mi verjetno uspe, če se zberem«.'
        ],
        doneWhen: 'Enkrat si nalogo otežil/-a in enkrat olajšal/-a.',
        write: 'Zaradi česa je bila naloga prelahka ali pretežka in kaj je pomagalo?'
      },
      {
        key: 'breaks',
        title: 'Vzemi si pravi odmor',
        when: 'Po vsakem bloku · 10–15 min',
        actions: [
          'Vstani, sprehodi se, popij vodo, poglej v daljavo.',
          'Brez družbenih omrežij in pošte: to so novi vnosi, ne počitek.'
        ],
        doneWhen: 'Vrneš se, ne da bi bil telefon del odmora.',
        add: { kind: 'routine', text: '10-minutni sprehod brez telefona po poglobljenem delu' }
      },
      {
        key: 'batch',
        title: 'Drobnarije opravi skupaj',
        when: 'Dvakrat na dan · po 30 min',
        actions: [
          'Določi dva termina za pošto in sporočila, na primer 11.30 in 16.00.',
          'Ko te kaj prekine, pred preklopom zapiši, kje si ostal/-a.',
          'Na dnevnem seznamu imej največ tri odprte naloge.'
        ],
        doneWhen: 'Cel teden z dvema terminoma za pošto na dan.',
        add: { kind: 'task', text: 'Določi dva stalna termina na dan za pošto in sporočila' }
      },
      {
        key: 'wins',
        title: 'Vsak dan zapiši en uspeh',
        when: 'Konec dneva · 2 min',
        actions: [
          'Zapiši eno stvar, ki se je premaknila naprej, in eno, ki te je ovirala.',
          'V petek preberi vseh pet zapisov in odstrani najpogostejšo oviro.'
        ],
        doneWhen: 'Deset zapisov in ena odstranjena ovira.',
        write: 'Ovira, ki se vedno vrača:',
        add: { kind: 'routine', text: 'Zapiši en majhen uspeh in eno oviro' }
      }
    ]
  },
  {
    slug: 'dont-lose-everything',
    title: 'Ostani v igri',
    promise: 'Poišči tistih nekaj stvari, ki bi te lahko uničile, in poskrbi, da tega ne zmore nobena posamezna.',
    duration: 'En konec tedna, nato 30 minut na četrtletje',
    source: {
      author: 'Vineer',
      handle: '@vineerpasam',
      url: 'https://x.com/vineerpasam/status/2131384624354091081',
      title: 'The ideas that stop you from losing everything'
    },
    ideas: [
      { name: 'Problem purana', gist: 'Dolgo mirno obdobje ni dokaz varnosti.' },
      { name: 'Cena nihajnosti', gist: 'Po 50-odstotni izgubi potrebuješ 100-odstotni dobiček, da si spet na ničli.' },
      { name: 'Debeli repi', gist: 'Pri denarju in dosegu lahko en dogodek odtehta vse ostale.' },
      { name: 'Kellyjevo pravilo', gist: 'Tudi ko so možnosti na tvoji strani, te prevelika stava uniči.' },
      { name: 'Ergodičnost', gist: 'Povprečje vseh ni to, kar se skozi čas zgodi enemu človeku.' },
      { name: 'Lindyjev učinek', gist: 'Ideje, ki trajajo že dolgo, bodo verjetno trajale še naprej.' }
    ],
    realityCheck:
      'Matematika tu drži: met kovanca za +50 % ali −40 % večini igralcev s časom res zmanjša denar. Kelly pa zahteva verjetnosti, ki jih v resničnem življenju redko poznaš, zato ga beri kot »stavi manj, kot se zdi prav«, ne kot formulo. Lindy je pravilo čez palec. To je splošno izobraževanje, ne nasvet o tvojih naložbah.',
    steps: [
      {
        key: 'single-points',
        title: 'Naštej svoje edine točke odpovedi',
        when: 'Sobota · 30 min',
        actions: [
          'Preglej prihodke, prihranke, zdravje, dom, podatke in ključne ljudi.',
          'Pri vsakem vprašaj: »Na kaj se zanašam, kar bi se jutri lahko ustavilo?« En delodajalec, ena stranka, en račun, en računalnik, eno geslo.',
          'Označi, kar je mirno že tako dolgo, da tega ne preverjaš več.'
        ],
        doneWhen: 'Vsaj pet postavk, vsaka z oceno od 1 do 5, kako hudo bi bilo.',
        write: 'Če bi se to jutri ustavilo, bi imel/-a težave:'
      },
      {
        key: 'height-or-money',
        title: 'Razvrsti jih: višina ali denar?',
        when: 'Sobota · 15 min',
        actions: [
          'Višina: najslabši primer je malo slabši od običajnega. Dovolj je običajna rezerva.',
          'Denar: en dogodek je lahko desetkrat hujši od vsega doslej. Nezavarovana odgovornost, dolg, tožba, huda bolezen.',
          'Drugo skupino postavi na prvo mesto, ne glede na to, kako malo verjetna se zdi.'
        ],
        doneWhen: 'Na vrhu sta dve ali tri tveganja »kot denar«.',
        write: 'Moja dve ali tri tveganja brez naravne meje:'
      },
      {
        key: 'runway',
        title: 'Izračunaj, koliko časa zdržiš',
        when: 'Sobota · 30 min',
        actions: [
          'Seštej stroške enega meseca, ki se jim ne moreš izogniti. Odhodke najdeš v razdelku Finance.',
          'Denar, do katerega prideš v enem tednu, deli s to vsoto. Rezultat so meseci, ki jih zdržiš.',
          'Izberi število mesecev, ob katerem bi mirno spal/-a, in samodejno mesečno nakazilo v to smer.'
        ],
        doneWhen: 'Poznaš obe številki: koliko imaš in koliko želiš.',
        write: 'Meseci zdaj, cilj in mesečno nakazilo:',
        add: { kind: 'task', text: 'Nastavi samodejno mesečno nakazilo v varnostno rezervo' }
      },
      {
        key: 'cap',
        title: 'Določi mejo za posamezno stavo',
        when: 'Nedelja · 20 min',
        actions: [
          'Stava je vse, kar lahko spodleti: projekt, stranka, nakup, pozicija.',
          'Pred vstopom zapiši: »Če gre to na nič, izgubim ___ in za okrevanje potrebujem ___.«',
          'Svojo mejo določi vnaprej, ko si miren/-na, in jo zapiši kot pravilo. Prostor za pravila je v Upravljanju portfelja.'
        ],
        doneWhen: 'Imaš eno zapisano pravilo, ki ga boš upošteval/-a tudi, ko boš prepričan/-a.',
        write: 'Moje pravilo: noben/-a posamezen/-na ___ me ne sme stati več kot ___.'
      },
      {
        key: 'close-one',
        title: 'Ta teden zapri najhujšo luknjo',
        when: 'Ta teden · 1–2 h',
        actions: [
          'Vzemi prvo postavko s seznama in poskrbi, da jo lahko preživiš.',
          'Primeri: preveri, kaj zavarovanje res krije, varnostno kopiraj slike in dokumente na drugo mesto, shrani obnovitvene kode, pogovori se z drugo možno stranko.',
          'Iz varnostne kopije obnovi eno datoteko. Nepreverjena kopija je varnost, kot jo pozna puran.'
        ],
        doneWhen: 'Ena postavka se je premaknila z »me uniči« na »me jezi«.',
        add: { kind: 'task', text: 'Zapri mojo največjo edino točko odpovedi' }
      },
      {
        key: 'typical',
        title: 'Vprašaj po tipičnem izidu',
        when: 'Pred vsako veliko odločitvijo · 10 min',
        actions: [
          'Kadar nekaj »v povprečju deluje«, vprašaj, kaj se je zgodilo večini, ki je poskusila.',
          'Poišči tiste, ki so odnehali: propadla podjetja, zaprte trgovine, opuščene diete.',
          'Si lahko privoščiš ponovitev, če prvi trije poskusi ne uspejo? Če ne, naj bo manjše.'
        ],
        doneWhen: 'Vprašanje si uporabil/-a pri eni resnični odločitvi.',
        write: 'Odločitev in kaj se je zgodilo večini, ki je poskusila:'
      },
      {
        key: 'quarterly',
        title: 'Vsako četrtletje si predstavljaj neuspeh',
        when: 'Enkrat na četrtletje · 30 min',
        actions: [
          'Predstavljaj si, da je leto pozneje in je šlo slabo. Zapiši, zakaj.',
          'Primerjaj s svojim seznamom in ga posodobi.',
          'Ko se dva nasveta razhajata, začni s tistim, ki deluje dlje.'
        ],
        doneWhen: 'Naslednji pregled je v tvojem koledarju.',
        add: { kind: 'task', text: 'Četrtletni pregled: moje edine točke odpovedi' }
      }
    ]
  },
  {
    slug: 'game-theory',
    title: 'Uporabi teorijo iger v vsakdanjem življenju',
    promise: 'Preden ukrepaš, poglej, kdo o čem odloča, kaj vsaka stran pridobi in kako sodelovanje narediti za najlažjo izbiro.',
    duration: '7 dni, nato 10 minut na pomembno odločitev',
    source: {
      author: 'mentalityof.men',
      handle: '@MentalityOfMenX',
      url: 'https://x.com/MentalityOfMenX/status/2131443679021961673',
      title: 'How to use game theory to win at life'
    },
    ideas: [
      { name: 'Nariši igro', gist: 'Igralci, dejanja, spodbude, informacije, vrstni red, trajanje in pravila, ki te omejujejo.' },
      { name: 'Določi vrsto', gist: 'Ista težava je lahko dilema, usklajevanje, pogajanje ali skrita informacija. Vsaka potrebuje drugo rešitev.' },
      { name: 'Dolga igra', gist: 'Ko pričakuješ, da se spet srečata, je zanesljivost vredna več kot hitra zmaga.' },
      { name: 'Druge možnosti', gist: 'Tvoj položaj v pogajanju je odvisen od tega, kaj lahko narediš, če dogovora ni.' },
      { name: 'Štirje vzvodi', gist: 'Spremeni izplačila, informacije, zaporedje ali trajanje.' }
    ],
    realityCheck:
      'Skrben vodnik, ki sam pove svoje omejitve: številke so izmišljeni primeri, sedemdnevni preizkus pa vaja, ne dokazana metoda. Ljudje niso tabele izplačil. Uporabi ga za razumevanje položaja in poštene dogovore, nikoli za manipulacijo bližnjih.',
    steps: [
      {
        key: 'map',
        title: '1. dan: nariši en resničen položaj',
        when: '1. dan · 15 min',
        actions: [
          'Izberi zadevo z drugo osebo, ki se je zataknila: plača, gospodinjska opravila, stranka, ki zamuja, skupni projekt.',
          'Zapiši, kdo lahko spremeni izid in kaj vsak od njih dejansko lahko naredi.',
          'Dodaj, kaj želi vsaka stran, kaj vsak ve ali skriva, kdo je prvi na potezi in ali se bosta še srečala.'
        ],
        doneWhen: 'Na risbi ni žalitev in ni domnev, zapisanih kot dejstva.',
        write: 'Igralci, možnosti, kaj želi vsak, kaj je skrito, kdo je prvi, ali se bo ponovilo?'
      },
      {
        key: 'compare',
        title: '2. dan: poglej z njihove strani',
        when: '2. dan · 15 min',
        actions: [
          'Nariši tabelo 2×2: ti sodeluješ ali ne, oni sodelujejo ali ne. Vsako polje oceni od 1 do 5 za obe strani.',
          'Pri vsaki svoji potezi vprašaj: »Kaj bi na njihovem mestu naredil razumen človek?«',
          'Obkroži ocene, ki so ugibanje. To so vprašanja zanje.'
        ],
        doneWhen: 'Znaš razložiti, zakaj je njihovo ravnanje zanje smiselno.',
        write: 'Z njihove strani je smiselno, ker:'
      },
      {
        key: 'diagnose',
        title: '3. dan: poimenuj vrsto igre',
        when: '3. dan · 10 min',
        actions: [
          'Oba bi s sodelovanjem pridobila, a se goljufanje splača: spremeni dolgoročno nagrado.',
          'Oba želita isto, a si nihče ne upa začeti: pričakovanja naj bodo vidna.',
          'Nekaj si delita: izboljšaj svoje druge možnosti in menjaj med temami.',
          'Ena stran ve več: prosi za dokaz, ne za obljubo.'
        ],
        doneWhen: 'Izbral/-a si eno vrsto in veš, kaj bi te prepričalo o nasprotnem.',
        write: 'To je predvsem težava vrste ___, ker ___.'
      },
      {
        key: 'alternatives',
        title: '4. dan: pripravi pravi načrt B',
        when: '4. dan · 30 min in nadaljevanje',
        actions: [
          'Zapiši, kaj boš res naredil/-a, če rečejo ne, s časom in stroškom.',
          'Pred pogovorom določi točko, na kateri odideš.',
          'Načrt B izboljšaj z enim konkretnim dejanjem: eno povpraševanje, ena prijava, ena ponudba. Nikoli ne blefiraj s ponudbami, ki jih nimaš.'
        ],
        doneWhen: 'Pri načrtu B je prvo dejanje že opravljeno.',
        write: 'Če dogovora ni, bom ___. Odidem pri ___.',
        add: { kind: 'task', text: 'Naredi en pravi korak za boljši načrt B' }
      },
      {
        key: 'commit',
        title: '5. dan: obljubo zamenjaj z mehanizmom',
        when: '5. dan · 20 min',
        actions: [
          'Poišči dogovor, ki temelji na »zaupaj mi«.',
          'Dodaj eno stvar, zaradi katere je lahko videti, ali velja: mejnik, polog, skupen seznam, datum.',
          'Dogovorita se, kaj se zgodi ob zamudi. Naj bo pošteno in naj se da razveljaviti.'
        ],
        doneWhen: 'Obe strani lahko brez prepira preverita, ali dogovor velja.',
        write: 'Dogovor in kako bova oba videla, da velja:'
      },
      {
        key: 'coordinate',
        title: '6. dan: odstrani eno nejasnost',
        when: '6. dan · 10 min',
        actions: [
          'En »kmalu« spremeni v kaj, kdo in do kdaj: »Končni osnutek pošljem do četrtka ob 16.00.«',
          'Vsakega posebej vprašaj, kaj misli, da je bilo dogovorjeno. Če se odgovori razlikujejo, dogovor zapiši.'
        ],
        doneWhen: 'Poslano eno sporočilo z rezultatom, odgovorno osebo in uro.',
        add: { kind: 'task', text: 'Pošlji eno sporočilo, ki »kmalu« zamenja z odgovorno osebo in uro' }
      },
      {
        key: 'review',
        title: '7. dan: napoved primerjaj z resničnostjo',
        when: '7. dan · 15 min',
        actions: [
          'Pred pogovorom zapiši: »Če naredim ___, pričakujem ___ v ___ dneh.«',
          'Potem zapiši, kaj se je res zgodilo in katera domneva je bila napačna.',
          'Popravi risbo, ne zgodbe.'
        ],
        doneWhen: 'Ena napoved je preverjena.',
        write: 'Napoved: ___. Zgodilo se je: ___. Napačno je bilo: ___.'
      },
      {
        key: 'audit',
        title: 'Ohrani 10-minutni pregled',
        when: 'Pred vsako pomembno odločitvijo · 10 min',
        actions: [
          '1.–2. minuta: odločitev in igralci. 3.–4.: spodbude in neznanke. 5.–6.: najboljši odzivi in naslednji krog.',
          '7.–8. minuta: načrt B in najslabši realen izid. 9.–10.: ena majhna poteza, ki prinese novo informacijo.',
          'Zadnje preverjanje: bi ti bilo prijetno, če bi druga oseba točno vedela, kaj počneš?'
        ],
        doneWhen: 'Uporabil/-a si ga pri treh odločitvah.',
        write: 'Tri odločitve, ki so šle skozi pregled:'
      }
    ]
  },
  {
    slug: 'rewire-to-earn',
    title: 'Treniraj veščino, ki prinese več',
    promise: 'Z namerno, neprijetno vajo povečaj, koliko lahko zaslužiš, ne da bi nasedel/-a obljubi o milijonih.',
    duration: '1 ura na dan, 12 tednov',
    source: {
      author: 'TheHumanCode',
      handle: '@TheHumanCode_6',
      url: 'https://x.com/TheHumanCode_6/status/2131470132576989257',
      title: 'Neuroplasticity will make you a millionaire'
    },
    ideas: [
      { name: 'Ponavljanje', gist: 'Izboljšaš se v vsem, kar ponavljaš, tudi v preverjanju telefona.' },
      { name: 'Območje raztega', gist: 'Napreduješ na robu svojih sposobnosti, kjer ti še spodleti.' },
      { name: 'Najprej dejanje', gist: 'Naredi, kar vloga zahteva, samozavest pride za tem.' },
      { name: 'Prvi korak', gist: '»Kaj je prvi korak?« te pripelje dlje kot »to je težko«.' }
    ],
    realityCheck:
      'Ta objava obljublja največ preveč. Nevroplastičnost je resnična, a te naredi boljšega v veščini, ne bogatega. Zgodba o 1,65 $ na uro je pričevanje enega človeka, za »avtopilot do 4. tedna« ni dobrih dokazov, odsvetovanje varčevanja pa je slab nasvet: kar obdržiš, šteje toliko kot to, kar zaslužiš. Ta načrt izvajaj ob načrtu »Ostani v igri«, ne namesto njega.',
    steps: [
      {
        key: 'skill',
        title: 'Izberi eno veščino, ki jo nekdo plača',
        when: '1. dan · 45 min',
        actions: [
          'Naštej tri veščine, za katere so ljudje na tvojem področju bolje plačani. Preveri oglase za delo, cenike ali vprašaj nekoga, ki zaposluje.',
          'Vsako oceni od 1 do 5: povpraševanje, zanimanje in kako hitro bi lahko pokazal/-a rezultat.',
          'Izberi eno za 12 tednov in drugima dvema reci ne.'
        ],
        doneWhen: 'Ena veščina s tremi resničnimi primeri, da jo nekdo plača.',
        write: 'Veščina in trije primeri, kdo zanjo plača:'
      },
      {
        key: 'old-story',
        title: 'Predelaj stavek, ki te ustavlja',
        when: '1. dan · 10 min',
        actions: [
          'Zapiši izgovor, ki ga največ uporabljaš: »Preveč sem zaprt/-a vase«, »Prepozno je«.',
          'Spremeni ga v vprašanje s prvim korakom: »Katera je najmanjša različica, ki jo zmorem ta teden?«'
        ],
        doneWhen: 'Novi stavek se konča z nečim, kar lahko narediš danes.',
        write: 'Stari stavek → prvi korak:'
      },
      {
        key: 'hour',
        title: 'Rezerviraj dnevno uro vaje',
        when: 'Vsak dan, 5 dni na teden · 60 min',
        actions: [
          'Isti čas, isti kraj. Zamenjaj jo za uro, ki jo zdaj preživiš pred zaslonom.',
          'Razdeli jo: 10 min ponavljanja, 40 min dela, ki ti gre najslabše, 10 min zapiskov.',
          'Gledanje tečajev ne šteje za vajo. Šteje, da nekaj narediš.'
        ],
        doneWhen: 'Deset ur vaje v prvih dveh tednih.',
        add: { kind: 'routine', text: 'Ura vaje: 40 minut dela, ki mi gre najslabše' }
      },
      {
        key: 'struggle',
        title: 'Ko postane težko, vztrajaj pet minut dlje',
        when: 'Pri vsaki vaji · 5 min',
        actions: [
          'Ko želiš odnehati, nastavi časovnik še na pet minut. Skušnjave običajno narastejo, dosežejo vrh in minejo.',
          'Kar ni uspelo, zapiši kot podatek: kaj si poskusil/-a, kaj se je zgodilo, kaj boš spremenil/-a.',
          'Če ti uspe skoraj vse, je naloga prelahka. Če skoraj nič, je pretežka.'
        ],
        doneWhen: 'Pet zapiskov o napaki in naslednjem poskusu.',
        write: 'Kaj ni uspelo in kaj poskusim naprej:'
      },
      {
        key: 'real-world',
        title: 'Vsak teden pokaži resnični osebi',
        when: 'Vsak teden od 2. tedna · 60 min',
        actions: [
          'Pošlji vzorec, daj ponudbo, objavi izdelek, prosi za kritiko.',
          'Zbiraj poskuse, ne pritrdilnih odgovorov. Ciljaj na tri na teden.',
          'Vprašaj: »Zaradi česa bi bilo to vredno plačila?«'
        ],
        doneWhen: 'Dvanajst poskusov je šlo v svet.',
        write: 'Komu je bilo pokazano in kaj so rekli:',
        add: { kind: 'task', text: 'Ta teden svoje delo pokaži trem ljudem in prosi za mnenje' }
      },
      {
        key: 'price',
        title: 'Enkrat ga spremeni v denar',
        when: '6.–8. teden',
        actions: [
          'Daj eno majhno plačljivo ponudbo ali pripravi pogovor o plači z dokazi o rezultatih.',
          'Za pripravo uporabi »Uporabi teorijo iger v vsakdanjem življenju«: njihovi interesi, tvoj načrt B, tvoja točka odhoda.'
        ],
        doneWhen: 'Enkrat si prosil/-a za denar, ne glede na odgovor.',
        add: { kind: 'task', text: 'Daj eno plačljivo ponudbo ali pripravi en pogovor o plači' }
      },
      {
        key: 'keep',
        title: 'Obdrži del tega, kar pridobiš',
        when: 'Ob prvem dodatnem prihodku · 10 min',
        actions: [
          'Preden pride, določi, kolikšen delež gre v varnostno rezervo, in to avtomatiziraj.',
          'Primerjaj ure in prihodke s 1. tednom. Nadaljuj, prilagodi ali izberi drugo veščino.'
        ],
        doneWhen: 'Odločitev po 12 tednih temelji na številkah.',
        write: 'Ure vaje, poskusi, prihodek prej in zdaj, odločitev:'
      }
    ]
  },
  {
    slug: 'attention-laws',
    title: 'Obvladaj zakonitosti pozornosti',
    promise: 'Opazi, kaj ujame tvojo pozornost, in ista načela pošteno uporabi, ko želiš biti slišan/-a.',
    duration: '3 tedni · 10–15 minut na dan',
    source: {
      author: 'Denko',
      handle: '@denko0x',
      url: 'https://x.com/denko0x/status/2131389288654987579',
      title: '15 psychological laws that control your attention'
    },
    ideas: [
      { name: 'Odpri', gist: 'Vrzel radovednosti, učinek Zeigarnikove in strah pred izgubo pritegnejo ljudi.' },
      { name: 'Izstopaj', gist: 'Von Restorffov učinek, sidranje in okvir določajo, kaj opazimo in kako to ocenimo.' },
      { name: 'Pridobi zaupanje', gist: 'Družbeni dokaz, gola izpostavljenost, vzajemnost in iskrena napaka (pratfall).' },
      { name: 'Naj ostane v spominu', gist: 'Pravilo vrha in konca, učinek IKEA in iluzija pogostosti.' },
      { name: 'Upaj si', gist: 'Redkost, kadar je resnična, in učinek žarometa: ljudje te opazijo precej manj, kot misliš.' }
    ],
    realityCheck:
      'To so težnje, ne zakoni, ki bi nadzirali ljudi. Sidranje in gola izpostavljenost sta dobro podprta, spominski del učinka Zeigarnikove se slabo ponavlja, moč strahu pred izgubo pa je odvisna od položaja. Napisano je za objave na X, a enako deluje pri e-pošti, predstavitvah in sestankih. Izmišljena redkost ali dokazi te stanejo zaupanja, ki ga gradiš.',
    steps: [
      {
        key: 'log',
        title: 'Ujemi svoje vabe',
        when: '1.–3. dan · 5 min na dan',
        actions: [
          'Vsakič, ko odpreš nekaj, česar nisi nameraval/-a, zapiši, kaj te je potegnilo: odprto vprašanje, strah, da kaj zamudiš, odštevanje, številka, množica.',
          'Po treh dneh poišči svoji dve šibki točki.'
        ],
        doneWhen: 'Deset zapiskov in dve poimenovani šibki točki.',
        write: 'Vabi, ki name najbolj delujeta:'
      },
      {
        key: 'defend',
        title: 'Zapri največji dve luknji',
        when: '4. dan · 20 min',
        actions: [
          'Izklopi vsa obvestila, ki ne prihajajo od človeka.',
          'Z domačega zaslona odstrani aplikacijo, ki se v zapiskih pojavi največkrat.',
          'Pri ponudbah »samo danes« počakaj 24 ur in najprej preveri običajno ceno, da prva številka ne postane tvoje sidro.'
        ],
        doneWhen: 'Prekinejo te lahko samo ljudje.',
        add: { kind: 'task', text: 'Izklopi vsa obvestila, ki ne prihajajo od človeka' }
      },
      {
        key: 'message',
        title: 'Predelaj sporočilo, ki ga moraš poslati',
        when: '5. dan · 20 min',
        actions: [
          'Začni z vrzeljo ali s ceno čakanja, v enem resničnem stavku.',
          'Namesto »veliko« uporabi eno točno številko in jo povej najprej.',
          'Poudari samo eno stvar. Če izstopa vse, ne izstopa nič.',
          'Končaj z enim samim naslednjim korakom, ker si ljudje zapomnijo konec.'
        ],
        doneWhen: 'Poslano in krajše od prve različice.',
        write: 'Moj prvi stavek in en naslednji korak:'
      },
      {
        key: 'give',
        title: 'Najprej daj, brez pogojev',
        when: '2. teden · 10 min na dan',
        actions: [
          'Vsak dan pomagaj eni osebi: odgovor, stik, predloga.',
          'Ne prosi za nič v zameno in ne vodi računov.'
        ],
        doneWhen: 'Pomoč petim ljudem.',
        add: { kind: 'routine', text: 'Danes pomagaj eni osebi, brez pogojev' }
      },
      {
        key: 'involve',
        title: 'Naj ljudje gradijo s tabo',
        when: '2. teden · en pogovor',
        actions: [
          'Namesto končanega načrta ponudi dve resnični možnosti in vprašaj, katera je boljša in zakaj.',
          'Uporabi, kar povedo, in jim to povej.',
          'Ob glavni prednosti svoje ideje omeni eno iskreno slabost.'
        ],
        doneWhen: 'Predlog nekoga drugega je viden v rezultatu.',
        write: 'Kaj sem vprašal/-a in kaj sem zaradi tega spremenil/-a:'
      },
      {
        key: 'ship',
        title: 'Objavi nekaj nepopolnega',
        when: '3. teden · 30 min',
        actions: [
          'Eno stvar deli, preden se zdi pripravljena: objavo, osnutek, vprašanje na sestanku.',
          'Ugani, koliko ljudi bo opazilo napake, nato preštej, koliko jih res je.',
          'Ponovi z isto temo, videzom ali mestom, da te ljudje začnejo prepoznavati.'
        ],
        doneWhen: 'Dve deljeni stvari in ugibanje, primerjano z resnično številko.',
        write: 'Pričakovanje: opazi ___ ljudi. V resnici: ___.'
      },
      {
        key: 'honest',
        title: 'Zapiši svoje pravilo poštenosti',
        when: 'Konec 3. tedna · 5 min',
        actions: [
          'Določi, česa nikoli ne boš naredil/-a: izmišljeni roki, izmišljene številke, lažne ocene, strah brez razloga.',
          'Preizkus: bi mi bilo prav, če bi vedeli, da uporabljam to načelo?'
        ],
        doneWhen: 'En stavek, ki bi ga lahko pokazal/-a ljudem, ki jih želiš prepričati.',
        write: 'Nikoli ne ___, da bi pritegnil/-a pozornost.'
      }
    ]
  }
]

export function gamePlanBySlug(slug: string) {
  return GAME_PLANS.find(plan => plan.slug === slug)
}

export function gamePlanStepId(plan: Pick<GamePlan, 'slug'>, step: Pick<GamePlanStep, 'key'>) {
  return `${plan.slug}.${step.key}`
}

const STEPS_BY_ID = new Map(GAME_PLANS.flatMap(plan => plan.steps.map(step => [gamePlanStepId(plan, step), { plan, step }] as const)))

export function findGamePlanStep(id: string) {
  return STEPS_BY_ID.get(id)
}

export interface GamePlanStepState {
  done: boolean
  note: string
  /** The step's task or routine item is already in the planner. */
  added: boolean
}

export type GamePlanStates = Record<string, GamePlanStepState>

/** How far along a plan is, and the first step still open. */
export function gamePlanProgress(plan: GamePlan, states: GamePlanStates) {
  const open = plan.steps.filter(step => !states[gamePlanStepId(plan, step)]?.done)
  const total = plan.steps.length
  const done = total - open.length
  return { done, total, percent: Math.round((done / total) * 100), next: open[0] ?? null }
}
