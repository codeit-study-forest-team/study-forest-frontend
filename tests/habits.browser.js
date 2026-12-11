// Playwright Page를 받는 브라우저 회귀 검사입니다. 실제 DB 데이터는 변경하지 않습니다.
// GET/변경 요청은 검증용 studyId에 대해서만 가로채고, finally에서 원래 페이지로 돌아갑니다.
async function mockStudyDetails(page) {
  const pattern = 'http://localhost:3000/studies/42424*/stats'
  const handler = (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        study: {
          id: Number(route.request().url().split('/')[4]),
          name: '검증용 스터디',
        },
      }),
    })
  await page.route(pattern, handler)
  return () => page.unroute(pattern, handler)
}

export async function runHabitsBrowserChecks(page) {
  const stopStudyMock = await mockStudyDetails(page)
  const original = page.url()
  const origin = original.match(/^https?:\/\/[^/]+/)[0]
  const studyId = 424242
  const pattern = `http://localhost:3000/studies/${studyId}/habits**`
  const date = '2031-01-02'
  let habits = [
    { id: 1, studyId, name: '검증용 습관', activeFrom: date, inactiveFrom: null, checked: false },
    {
      id: 2,
      studyId,
      name: '이미 체크한 습관',
      activeFrom: date,
      inactiveFrom: null,
      checked: true,
    },
  ]
  let nextId = 3
  let failGet = true
  let failPost = false
  let failPatch = false
  let failCheck = false
  let failHide = false
  let getGate = null
  let checkGate = null
  const requests = []
  const results = {}
  const assert = (condition, name) => {
    if (!condition) throw new Error(`브라우저 검사 실패: ${name}`)
    results[name] = true
  }
  function gate() {
    let release
    let started
    return {
      wait: new Promise((resolve) => {
        release = resolve
      }),
      started: new Promise((resolve) => {
        started = resolve
      }),
      release: () => release(),
      mark: () => started(),
    }
  }
  const handler = async (route) => {
    const request = route.request()
    const method = request.method()
    const path = request
      .url()
      .replace(/^https?:\/\/[^/]+/, '')
      .split('?')[0]
    const body = request.postData()
    requests.push({ method, path, body, contentType: request.headers()['content-type'] })
    const json = (data, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) })
    if (method === 'GET') {
      if (getGate) {
        getGate.mark()
        await getGate.wait
      }
      return failGet ? json({ message: '조회 실패 검증' }, 500) : json({ date, habits })
    }
    if (method === 'POST') {
      if (failPost) return json({ message: '추가 실패 검증' }, 400)
      const habit = {
        id: nextId++,
        studyId,
        name: JSON.parse(body).name,
        activeFrom: date,
        inactiveFrom: null,
        checked: false,
      }
      habits = [...habits, habit]
      return json(habit, 201)
    }
    const habitId = Number(path.split('/')[4])
    const habit = habits.find((item) => item.id === habitId)
    if (path.endsWith('/check')) {
      if (checkGate) {
        checkGate.mark()
        await checkGate.wait
      }
      if (failCheck) return json({ message: '체크 실패 검증' }, 500)
      habit.checked = method === 'PUT'
      return json({ habitId, date, checked: habit.checked })
    }
    if (method === 'PATCH') {
      if (failPatch) return json({ message: '이름 수정 실패 검증' }, 400)
      habit.name = JSON.parse(body).name
      return json(habit)
    }
    if (method === 'DELETE') {
      if (failHide) return json({ message: '숨김 실패 검증' }, 500)
      habits = habits.filter((item) => item.id !== habitId)
      return route.fulfill({ status: 204 })
    }
    return json({ message: '예상하지 않은 요청' }, 400)
  }
  const manager = page.getByRole('dialog', { name: '습관 목록', exact: true })
  const editor = () => page.getByRole('dialog', { name: /습관 추가|습관 이름 수정/ })
  const ready = () =>
    page.locator('[role="checkbox"]:enabled').first().waitFor({ state: 'visible' })
  async function openManager() {
    await page.getByRole('button', { name: '목록 수정', exact: true }).dispatchEvent('click')
    await manager.waitFor({ state: 'visible' })
  }
  async function openAdd() {
    await manager.getByRole('button', { name: '습관 추가', exact: true }).dispatchEvent('click')
    await editor().waitFor({ state: 'visible' })
  }
  async function closeManager() {
    await manager.getByRole('button', { name: '닫기', exact: true }).dispatchEvent('click')
    await manager.waitFor({ state: 'hidden' })
  }
  async function submit() {
    await editor().locator('button[type="submit"]').dispatchEvent('click')
  }
  try {
    await page.route(pattern, handler)
    await page.goto(`${origin}/studies/${studyId}/habits`)
    await page
      .getByRole('alert')
      .getByText('조회 실패 검증', { exact: true })
      .waitFor({ state: 'visible' })
    assert(
      await page.getByRole('button', { name: '다시 불러오기' }).isEnabled(),
      '조회 실패와 재시도',
    )
    failGet = false
    getGate = gate()
    await page.getByRole('button', { name: '다시 불러오기' }).dispatchEvent('click')
    await getGate.started
    assert(await page.getByRole('status').isVisible(), '조회 로딩 표시')
    getGate.release()
    getGate = null
    await ready()
    assert((await page.locator('time').innerText()).startsWith(date), '서버 날짜 사용')
    assert(
      (await page
        .getByRole('checkbox', { name: '이미 체크한 습관' })
        .getAttribute('aria-checked')) === 'true',
      '서버 checked 초기값',
    )

    checkGate = gate()
    const first = page.getByRole('checkbox', { name: '검증용 습관', exact: true })
    await first.dispatchEvent('click')
    await checkGate.started
    await first.dispatchEvent('click')
    assert(
      (await first.isDisabled()) && requests.filter((item) => item.method === 'PUT').length === 1,
      '중복 체크 요청 차단',
    )
    checkGate.release()
    checkGate = null
    await page
      .locator('[role="checkbox"][aria-checked="true"]:enabled')
      .first()
      .waitFor({ state: 'visible' })
    await ready()
    assert((await first.getAttribute('aria-checked')) === 'true', 'PUT 체크 반영')
    await first.dispatchEvent('click')
    await page
      .getByRole('checkbox', { name: '검증용 습관', checked: false })
      .waitFor({ state: 'visible' })
    await ready()
    assert(
      requests.some((item) => item.method === 'DELETE' && item.path.endsWith('/1/check')),
      'DELETE 체크 해제',
    )
    failCheck = true
    await first.dispatchEvent('click')
    await page
      .getByRole('alert')
      .getByText('체크 실패 검증', { exact: true })
      .waitFor({ state: 'visible' })
    assert((await first.getAttribute('aria-checked')) === 'false', '체크 실패 시 기존 상태 유지')
    failCheck = false

    await openManager()
    await openAdd()
    const input = editor().getByRole('textbox', { name: '습관 이름' })
    await input.fill('😀'.repeat(31))
    assert(await editor().locator('button[type="submit"]').isDisabled(), '31개 코드 포인트 차단')
    await input.fill('😀'.repeat(30))
    assert(await editor().locator('button[type="submit"]').isEnabled(), '30개 코드 포인트 허용')
    await input.fill('  추가한 습관  ')
    failPost = true
    await submit()
    await editor().getByText('추가 실패 검증', { exact: true }).waitFor({ state: 'visible' })
    assert((await input.inputValue()) === '  추가한 습관  ', '추가 실패 시 입력 유지')
    failPost = false
    await submit()
    await editor().waitFor({ state: 'hidden' })
    await manager.locator('button[aria-label="습관 추가"]:enabled').waitFor({ state: 'visible' })
    assert(habits.length === 3 && habits[2].name === '추가한 습관', 'POST trim과 목록 동기화')

    await manager
      .getByRole('button', { name: '추가한 습관 이름 수정', exact: true })
      .dispatchEvent('click')
    await editor().waitFor({ state: 'visible' })
    assert((await input.inputValue()) === '추가한 습관', '이름 수정 초기값')
    await input.fill('  수정한 습관  ')
    failPatch = true
    await submit()
    await editor().getByText('이름 수정 실패 검증', { exact: true }).waitFor({ state: 'visible' })
    assert(
      (await input.inputValue()) === '  수정한 습관  ' && habits[2].name === '추가한 습관',
      '수정 실패 시 입력과 목록 유지',
    )
    failPatch = false
    await submit()
    await editor().waitFor({ state: 'hidden' })
    await manager.locator('button[aria-label="습관 추가"]:enabled').waitFor({ state: 'visible' })
    assert(habits[2].name === '수정한 습관', 'PATCH 이름 수정')
    failHide = true
    await manager
      .getByRole('button', { name: '수정한 습관 숨기기', exact: true })
      .dispatchEvent('click')
    await manager.getByText('숨김 실패 검증', { exact: true }).waitFor({ state: 'visible' })
    assert((await manager.getByRole('listitem').count()) === 3, '숨김 실패 시 목록 유지')
    failHide = false
    while (habits.length) {
      await manager
        .locator('button[title="오늘부터 습관 숨기기"]:enabled')
        .first()
        .waitFor({ state: 'visible' })
      await manager
        .locator('button[title="오늘부터 습관 숨기기"]:enabled')
        .first()
        .dispatchEvent('click')
      await manager.locator('button[aria-label="습관 추가"]:enabled').waitFor({ state: 'visible' })
    }
    await closeManager()
    await page.getByText('아직 습관이 없어요', { exact: false }).waitFor({ state: 'visible' })
    assert((await page.getByRole('checkbox').count()) === 0, '204 숨김과 빈 목록 표시')
    assert(
      requests
        .filter((item) => ['POST', 'PATCH'].includes(item.method))
        .every((item) => item.contentType?.includes('application/json')),
      'JSON Content-Type',
    )
    assert(
      requests.filter((item) => item.path.endsWith('/check')).every((item) => !item.body),
      '체크 요청 본문 없음',
    )
    assert(
      requests.every((item) => !item.path.includes('?')),
      '오늘 API만 사용',
    )
    return results
  } finally {
    getGate?.release()
    checkGate?.release()
    await stopStudyMock()
    await page.unroute(pattern, handler)
    await page.goto(original)
  }
}

export async function runHabitsRaceChecks(page) {
  const stopStudyMock = await mockStudyDetails(page)
  const original = page.url()
  const origin = original.match(/^https?:\/\/[^/]+/)[0]
  const oldId = 424243
  const newId = 424244
  const pattern = 'http://localhost:3000/studies/42424*/habits**'
  const oldDate = '2031-01-02'
  const newDate = '2031-01-03'
  let phase = 'query'
  function gate() {
    let release
    let started
    return {
      wait: new Promise((resolve) => {
        release = resolve
      }),
      started: new Promise((resolve) => {
        started = resolve
      }),
      release: () => release(),
      mark: () => started(),
    }
  }
  const oldQuery = gate()
  const oldMutation = gate()
  const queryReplies = []
  const mutationReplies = []
  function payload(studyId) {
    const newer = studyId === newId
    return {
      date: newer ? newDate : oldDate,
      habits: [
        {
          id: 1,
          studyId,
          name: newer ? '새 스터디 습관' : '이전 스터디 습관',
          activeFrom: oldDate,
          inactiveFrom: null,
          checked: true,
        },
      ],
    }
  }
  const handler = async (route) => {
    const request = route.request()
    const parts = request
      .url()
      .replace(/^https?:\/\/[^/]+/, '')
      .split('/')
    const studyId = Number(parts[2])
    if (studyId !== oldId && studyId !== newId) return route.fallback()
    const held =
      studyId === oldId && request.method() === 'GET' && phase === 'query'
        ? oldQuery
        : studyId === oldId && request.method() === 'DELETE'
          ? oldMutation
          : null
    let finish
    if (held) {
      const completion = new Promise((resolve) => {
        finish = resolve
      })
      if (held === oldQuery) queryReplies.push(completion)
      else mutationReplies.push(completion)
      held.mark()
      await held.wait
    }
    try {
      const data =
        request.method() === 'GET'
          ? payload(studyId)
          : { habitId: 1, date: oldDate, checked: false }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(data),
      })
    } catch {
      // AbortController로 취소한 이전 요청에 대한 fulfill 실패는 정상입니다.
    } finally {
      finish?.()
    }
  }
  async function move(studyId) {
    await page.evaluate((path) => {
      history.pushState({}, '', path)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }, `/studies/${studyId}/habits`)
  }
  async function assertNewScreen() {
    const checkbox = page.getByRole('checkbox', { name: '새 스터디 습관', exact: true })
    await checkbox.waitFor({ state: 'visible' })
    const correct =
      (await checkbox.getAttribute('aria-checked')) === 'true' &&
      (await page.locator('time').innerText()).startsWith(newDate) &&
      (await page.getByRole('checkbox', { name: '이전 스터디 습관', exact: true }).count()) === 0 &&
      (await checkbox.isEnabled())
    if (!correct) throw new Error('이전 응답이 새 스터디 화면을 변경했습니다.')
  }
  try {
    await page.route(pattern, handler)
    await page.goto(`${origin}/studies/${oldId}/habits`)
    await oldQuery.started
    await move(newId)
    await assertNewScreen()
    oldQuery.release()
    await Promise.all(queryReplies)
    await assertNewScreen()

    phase = 'mutation'
    await move(oldId)
    const oldCheckbox = page.getByRole('checkbox', { name: '이전 스터디 습관', exact: true })
    await oldCheckbox.waitFor({ state: 'visible' })
    await oldCheckbox.dispatchEvent('click')
    await oldMutation.started
    await move(newId)
    await assertNewScreen()
    oldMutation.release()
    await Promise.all(mutationReplies)
    await assertNewScreen()
    return {
      lateQueryIgnored: true,
      lateMutationIgnored: true,
      newStudyDateAndCheckedPreserved: true,
    }
  } finally {
    oldQuery.release()
    oldMutation.release()
    await stopStudyMock()
    await page.unroute(pattern, handler)
    await page.goto(original)
  }
}

export async function runHabitsRefreshFailureChecks(page) {
  const stopStudyMock = await mockStudyDetails(page)
  const original = page.url()
  const origin = original.match(/^https?:\/\/[^/]+/)[0]
  const studyId = 424245
  const pattern = `http://localhost:3000/studies/${studyId}/habits**`
  let failGet = false
  let habits = []
  const handler = async (route) => {
    const request = route.request()
    const json = (data, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) })
    if (request.method() === 'POST') {
      const habit = {
        id: 1,
        studyId,
        name: request.postDataJSON().name,
        activeFrom: '2031-01-02',
        inactiveFrom: null,
        checked: false,
      }
      habits = [habit]
      failGet = true
      return json(habit, 201)
    }
    return failGet
      ? json({ message: '목록 갱신 실패 검증' }, 500)
      : json({ date: '2031-01-02', habits })
  }
  try {
    await page.route(pattern, handler)
    await page.goto(`${origin}/studies/${studyId}/habits`)
    await page.getByText('아직 습관이 없어요', { exact: false }).waitFor({ state: 'visible' })
    await page.getByRole('button', { name: '목록 수정', exact: true }).dispatchEvent('click')
    const manager = page.getByRole('dialog', { name: '습관 목록', exact: true })
    await manager.waitFor({ state: 'visible' })
    await manager.getByRole('button', { name: '습관 추가', exact: true }).dispatchEvent('click')
    const editor = page.getByRole('dialog', { name: '습관 추가', exact: true })
    await editor.getByRole('textbox', { name: '습관 이름' }).fill('저장은 성공한 습관')
    await editor.locator('button[type="submit"]').dispatchEvent('click')
    await editor.waitFor({ state: 'hidden' })
    await manager.getByText('목록 갱신 실패 검증', { exact: true }).waitFor({ state: 'visible' })
    const committedDespiteRefreshError = await manager
      .getByRole('button', { name: '저장은 성공한 습관 이름 수정', exact: true })
      .isVisible()
    failGet = false
    await manager.getByRole('button', { name: '다시 불러오기', exact: true }).dispatchEvent('click')
    await manager.getByText('목록 갱신 실패 검증', { exact: true }).waitFor({ state: 'hidden' })
    await manager.getByRole('button', { name: '닫기', exact: true }).dispatchEvent('click')
    await manager.waitFor({ state: 'hidden' })
    const retryPreservesSavedItem = await page
      .getByRole('checkbox', { name: '저장은 성공한 습관', exact: true })
      .isVisible()
    if (!committedDespiteRefreshError || !retryPreservesSavedItem)
      throw new Error('변경 성공 후 GET 실패 처리 검증 실패')
    return { committedDespiteRefreshError, retryPreservesSavedItem }
  } finally {
    await stopStudyMock()
    await page.unroute(pattern, handler)
    await page.goto(original)
  }
}
