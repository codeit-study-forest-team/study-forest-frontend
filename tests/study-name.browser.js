// 스터디명 조회·오류 복구·스터디 이동 시 늦은 응답을 검증합니다. 실제 DB는 변경하지 않습니다.
export async function runStudyNameChecks(page) {
  const original = page.url()
  const origin = original.match(/^https?:\/\/[^/]+/)[0]
  const pattern = 'http://localhost:3000/studies/43434**'
  let fail = true
  let late = false
  let releaseOld
  let markOldStarted
  const oldStarted = new Promise((resolve) => {
    markOldStarted = resolve
  })
  const oldGate = new Promise((resolve) => {
    releaseOld = resolve
  })
  const oldReplies = []
  const requests = []
  const handler = async (route) => {
    const path = route
      .request()
      .url()
      .replace(/^https?:\/\/[^/]+/, '')
    const studyId = Number(path.split('/')[2])
    requests.push({ path, method: route.request().method() })
    const json = (data, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) })
    if (path.endsWith('/habits'))
      return json({
        date: '2026-12-10',
        habits: [{ id: 1, studyId, name: '제목 오류와 독립적인 습관', checked: false }],
      })
    if (late && studyId === 434341) {
      let finish
      oldReplies.push(
        new Promise((resolve) => {
          finish = resolve
        }),
      )
      markOldStarted()
      await oldGate
      try {
        return await json({ study: { id: studyId, name: '늦게 도착한 이전 스터디' } })
      } catch {
        return undefined
      } finally {
        finish()
      }
    }
    return fail
      ? json({ message: '스터디 조회 실패 검증' }, 500)
      : json({
          study: {
            id: studyId,
            name: studyId === 434342 ? '새로운 스터디 이름' : 'API에서 받은 스터디 이름',
          },
        })
  }
  try {
    await page.route(pattern, handler)
    await page.goto(`${origin}/studies/434341/habits`)
    await page.getByText('스터디 조회 실패 검증', { exact: true }).waitFor({ state: 'visible' })
    const retryButtonRemoved =
      (await page.getByRole('button', { name: '스터디명 다시 불러오기' }).count()) === 0
    const habitsStillWork = await page
      .getByRole('checkbox', { name: '제목 오류와 독립적인 습관' })
      .isVisible()
    fail = false
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.getByText('API에서 받은 스터디 이름', { exact: true }).waitFor({ state: 'visible' })
    late = true
    await page.reload({ waitUntil: 'domcontentloaded' })
    await oldStarted
    await page.evaluate(() => {
      history.pushState({}, '', '/studies/434342/habits')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await page.getByText('새로운 스터디 이름', { exact: true }).waitFor({ state: 'visible' })
    releaseOld()
    await Promise.all(oldReplies)
    const lateIgnored =
      (await page.getByText('새로운 스터디 이름', { exact: true }).isVisible()) &&
      (await page.getByText('늦게 도착한 이전 스터디', { exact: true }).count()) === 0
    const routeIdUsed =
      requests.some((request) => request.path === '/studies/434341/stats') &&
      requests.some((request) => request.path === '/studies/434342/stats') &&
      requests.every((request) => /\/(habits|stats)$/.test(request.path))
    if (!habitsStillWork || !retryButtonRemoved || !lateIgnored || !routeIdUsed)
      throw new Error('스터디명 연결 검사 실패')
    return {
      habitsStillWork,
      retryButtonRemoved,
      lateIgnored,
      routeIdUsed,
      readOnly: requests.every((request) => request.method === 'GET'),
    }
  } finally {
    releaseOld()
    await page.unroute(pattern, handler)
    await page.goto(original)
  }
}
