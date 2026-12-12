import type {
  AiBriefRecord,
  AuthIdentityRecord,
  AuditEventRecord,
  FinanceAccountRecord,
  FinanceCategoryRecord,
  FinanceTransactionRecord,
  FocusSessionRecord,
  GoalAreaRecord,
  GoalMilestoneRecord,
  JournalEntryRecord,
  MonthlyTargetRecord,
  ObjectiveRecord,
  PlannerState,
  PlannerUserRecord,
  TaskRecord,
  TimeBlockRecord
} from '~~/shared/types/planner'
import { createId } from '~~/server/utils/id'

function initialsFromName(name: string) {
  return name
    .split(' ')
    .map(part => part.trim()[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export async function createDemoState(email: string, password: string): Promise<PlannerState> {
  const now = new Date('2026-04-16T08:00:00.000Z')
  const iso = (value: string) => new Date(value).toISOString()
  const userId = createId('user')
  const accountPrimaryId = createId('account')
  const accountInvestmentId = createId('account')
  const categoryDiningId = createId('category')
  const categoryTravelId = createId('category')
  const categoryIncomeId = createId('category')
  const categoryInfrastructureId = createId('category')
  const goalWealthId = createId('goal')
  const goalTravelId = createId('goal')
  const objectiveDeckId = createId('objective')
  const objectivePortfolioId = createId('objective')
  const objectiveDinnerId = createId('objective')

  const user: PlannerUserRecord = {
    id: userId,
    email,
    displayName: 'Julian Sterling',
    avatarInitials: initialsFromName('Julian Sterling'),
    role: 'owner',
    emailVerified: true,
    passwordHash: await hashPassword(password),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  }

  const objectives: ObjectiveRecord[] = [
    {
      id: objectiveDeckId,
      userId,
      title: 'Dokončaj strateško predstavitev za Q4',
      detail: 'Zakleni zgodbo, finančno prilogo in okvir za upravo za naslednji teden.',
      status: 'focus',
      urgency: 'critical',
      focusWindow: '07:00 - 10:00',
      scheduledFor: iso('2026-04-16T09:00:00.000Z'),
      dueDate: iso('2026-04-16T17:00:00.000Z'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: objectivePortfolioId,
      userId,
      title: 'Preglej uspešnost portfelja',
      detail: 'Primerjaj nenujne izdatke z vplačili v sklad Zürich.',
      status: 'scheduled',
      urgency: 'high',
      focusWindow: '12:30 - 13:15',
      scheduledFor: iso('2026-04-16T12:30:00.000Z'),
      dueDate: iso('2026-04-17T15:00:00.000Z'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: objectiveDinnerId,
      userId,
      title: 'Potrdi večerjo ob obletnici',
      detail: 'Uredi prostor, seznam gostov in prevoze za jutri zvečer.',
      status: 'indoor',
      urgency: 'medium',
      focusWindow: 'Večer',
      scheduledFor: null,
      dueDate: iso('2026-04-17T18:00:00.000Z'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]

  const tasks: TaskRecord[] = [
    {
      id: createId('task'),
      userId,
      objectiveId: objectiveDeckId,
      title: 'Osveži prilogo s kazalniki za upravo',
      status: 'doing',
      dueDate: iso('2026-04-16T10:30:00.000Z'),
      createdAt: now.toISOString()
    },
    {
      id: createId('task'),
      userId,
      objectiveId: objectivePortfolioId,
      title: 'Preveri aprilske kategorije porabe',
      status: 'todo',
      dueDate: iso('2026-04-16T14:00:00.000Z'),
      createdAt: now.toISOString()
    }
  ]

  const timeBlocks: TimeBlockRecord[] = [
    {
      id: createId('block'),
      userId,
      objectiveId: objectiveDeckId,
      title: 'Pregled z upravo',
      description: 'Analiza četrtletja in finančno načrtovanje naprej.',
      startsAt: iso('2026-04-16T09:00:00.000Z'),
      endsAt: iso('2026-04-16T10:00:00.000Z'),
      kind: 'meeting',
      tone: 'ink',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: createId('block'),
      userId,
      objectiveId: objectivePortfolioId,
      title: 'Kosilo s partnerji sklada',
      description: 'Pogovor o krogu C in uskladitev poti v Zürich.',
      startsAt: iso('2026-04-16T12:30:00.000Z'),
      endsAt: iso('2026-04-16T13:30:00.000Z'),
      kind: 'meeting',
      tone: 'teal',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: createId('block'),
      userId,
      objectiveId: objectiveDeckId,
      title: 'Poglobljeno delo: strateška zgodba',
      description: 'Miren blok za uvodno zgodbo in stran s priporočili.',
      startsAt: iso('2026-04-16T15:00:00.000Z'),
      endsAt: iso('2026-04-16T16:30:00.000Z'),
      kind: 'focus',
      tone: 'mist',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: createId('block'),
      userId,
      objectiveId: null,
      title: 'Predaja za pot v Zürich',
      description: 'Potrdi hotel, prevoz na večerjo in mapo s potnim listom.',
      startsAt: iso('2026-04-17T08:00:00.000Z'),
      endsAt: iso('2026-04-17T08:45:00.000Z'),
      kind: 'travel',
      tone: 'teal',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]

  const focusSessions: FocusSessionRecord[] = [
    {
      id: createId('focus'),
      userId,
      objectiveId: objectiveDeckId,
      title: 'Pisanje poročila za upravo',
      plannedMinutes: 90,
      actualMinutes: 84,
      startedAt: iso('2026-04-16T06:45:00.000Z'),
      endedAt: iso('2026-04-16T08:09:00.000Z'),
      dayKey: '2026-04-16',
      createdAt: now.toISOString()
    },
    {
      id: createId('focus'),
      userId,
      objectiveId: objectivePortfolioId,
      title: 'Usklajevanje portfelja',
      plannedMinutes: 45,
      actualMinutes: 38,
      startedAt: iso('2026-04-15T07:00:00.000Z'),
      endedAt: iso('2026-04-15T07:38:00.000Z'),
      dayKey: '2026-04-15',
      createdAt: now.toISOString()
    }
  ]

  const journalEntries: JournalEntryRecord[] = [
    {
      id: createId('journal'),
      userId,
      title: 'Jutranji razmislek o strategiji',
      body:
        'Tihe jutranje ure so še vedno najjasnejši del dneva. Predstavitev končno prehaja od opažanj k prepričanju, zato je naslednji korak poenostavitev, ne več vsebine.',
      prompt: 'Katera današnja odločitev ščiti dolgoročni zagon?',
      focusTag: 'Fokus',
      entryDate: '2026-04-16',
      createdAt: iso('2026-04-16T06:20:00.000Z'),
      updatedAt: iso('2026-04-16T06:20:00.000Z')
    },
    {
      id: createId('journal'),
      userId,
      title: 'Večerni zaključek',
      body:
        'Prehodi med nalogami so bili čistejši kot včeraj, predvsem ker je koledar končno odražal resnično energijo namesto idealnih obveznosti.',
      prompt: 'Kaj je treba jutri odstraniti?',
      focusTag: 'Pregled',
      entryDate: '2026-04-15',
      createdAt: iso('2026-04-15T19:12:00.000Z'),
      updatedAt: iso('2026-04-15T19:12:00.000Z')
    }
  ]

  const goalAreas: GoalAreaRecord[] = [
    {
      id: goalWealthId,
      userId,
      title: 'Rast premoženja',
      summary: 'Ostani pred letnim ciljem varčevanja in ohrani premišljene nenujne izdatke.',
      currentPercent: 65,
      targetPercent: 100,
      tone: 'ink',
      dueDate: iso('2026-12-31T12:00:00.000Z'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      id: goalTravelId,
      userId,
      title: 'Načrt potovanj',
      summary: 'Potovanja načrtuj okoli počitka, ne okoli naglice.',
      currentPercent: 46,
      targetPercent: 100,
      tone: 'teal',
      dueDate: iso('2026-10-01T12:00:00.000Z'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]

  const goalMilestones: GoalMilestoneRecord[] = [
    {
      id: createId('milestone'),
      userId,
      goalAreaId: goalWealthId,
      title: 'Doseži aprilski mejnik varčevanja',
      status: 'completed',
      targetDate: iso('2026-04-30T12:00:00.000Z'),
      createdAt: now.toISOString()
    },
    {
      id: createId('milestone'),
      userId,
      goalAreaId: goalTravelId,
      title: 'Določi merila za pot v Zürich',
      status: 'active',
      targetDate: iso('2026-04-20T12:00:00.000Z'),
      createdAt: now.toISOString()
    }
  ]

  const financeAccounts: FinanceAccountRecord[] = [
    {
      id: accountPrimaryId,
      userId,
      name: 'Glavni račun',
      type: 'checking',
      currency: 'USD',
      balance: 18240,
      createdAt: now.toISOString()
    },
    {
      id: accountInvestmentId,
      userId,
      name: 'Sklad rasti Zürich',
      type: 'investment',
      currency: 'USD',
      balance: 1402260,
      createdAt: now.toISOString()
    }
  ]

  const financeCategories: FinanceCategoryRecord[] = [
    {
      id: categoryDiningId,
      userId,
      name: 'Restavracije',
      type: 'expense',
      icon: 'utensils-crossed',
      budget: 4000,
      createdAt: now.toISOString()
    },
    {
      id: categoryTravelId,
      userId,
      name: 'Potovanja',
      type: 'expense',
      icon: 'plane',
      budget: 6000,
      createdAt: now.toISOString()
    },
    {
      id: categoryInfrastructureId,
      userId,
      name: 'Infrastruktura',
      type: 'expense',
      icon: 'server',
      budget: 3000,
      createdAt: now.toISOString()
    },
    {
      id: categoryIncomeId,
      userId,
      name: 'Prihodki od kapitala',
      type: 'income',
      icon: 'banknote',
      budget: null,
      createdAt: now.toISOString()
    }
  ]

  const financeTransactions: FinanceTransactionRecord[] = [
    {
      id: createId('txn'),
      userId,
      accountId: accountPrimaryId,
      categoryId: categoryInfrastructureId,
      title: 'Storitev v oblaku',
      amount: 840,
      direction: 'expense',
      status: 'verified',
      occurredAt: iso('2026-04-16T09:45:00.000Z'),
      notes: 'Naročnina na delovni prostor AI',
      createdAt: now.toISOString()
    },
    {
      id: createId('txn'),
      userId,
      accountId: accountPrimaryId,
      categoryId: categoryTravelId,
      title: 'Polog za hotel Maison de Luxe',
      amount: 2100,
      direction: 'expense',
      status: 'verified',
      occurredAt: iso('2026-04-15T12:00:00.000Z'),
      notes: 'Vikend nastanitev v Zürichu',
      createdAt: now.toISOString()
    },
    {
      id: createId('txn'),
      userId,
      accountId: accountInvestmentId,
      categoryId: categoryIncomeId,
      title: 'Ponovno vlaganje dividend',
      amount: 4250,
      direction: 'income',
      status: 'verified',
      occurredAt: iso('2026-04-12T15:00:00.000Z'),
      notes: 'Poravnano na naložbeni račun',
      createdAt: now.toISOString()
    }
  ]

  const monthlyTargets: MonthlyTargetRecord[] = [
    {
      id: createId('target'),
      userId,
      monthKey: '2026-04',
      spendingLimit: 18000,
      savingsTarget: 12000,
      incomeTarget: 22000,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }
  ]

  const aiBriefs: AiBriefRecord[] = [
    {
      id: createId('brief'),
      userId,
      kind: 'daily',
      headline: 'Mirno vodenje popoldneva.',
      summary:
        'Pri poglobljenem delu si pred načrtom, znotraj meje porabe in z eno nujno nalogo za fokus blok ob 15.00.',
      recommendations: [
        'Fokus blok ob 15.00 zaščiti pred novimi sestanki.',
        'Pregled portfelja zaključi pred novimi nenujnimi izdatki.'
      ],
      createdAt: now.toISOString()
    }
  ]

  const auditEvents: AuditEventRecord[] = []
  const authIdentities: AuthIdentityRecord[] = []

  return {
    users: [user],
    authIdentities,
    emailVerificationTokens: [],
    passwordResetTokens: [],
    objectives,
    tasks,
    timeBlocks,
    focusSessions,
    journalEntries,
    goalAreas,
    goalMilestones,
    financeAccounts,
    financeCategories,
    financeTransactions,
    monthlyTargets,
    aiBriefs,
    auditEvents
  }
}
