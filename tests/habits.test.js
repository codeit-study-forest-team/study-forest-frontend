import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { AxiosError, isCancel } from 'axios'
import axiosInstance from '../src/api/axiosInstance.js'
import {
  createHabit,
  deleteHabit,
  getHabits,
  setHabitChecked,
  updateHabit,
} from '../src/api/habits.js'
import { getHabitNameError, normalizeHabitName } from '../src/utils/habitName.js'

const originalAdapter = axiosInstance.defaults.adapter
afterEach(() => {
  axiosInstance.defaults.adapter = originalAdapter
})

const habit = {
  id: 7,
  studyId: 42,
  name: '영단어 30개',
  activeFrom: '2026-12-09',
  inactiveFrom: null,
  checked: false,
}

function mockResponse(data, status = 200) {
  let request
  axiosInstance.defaults.adapter = async (config) => {
    request = config
    return { data, status, statusText: 'OK', headers: {}, config }
  }
  return () => request
}

test('이름은 trim 후 Unicode 코드 포인트 1~30자로 검증한다', () => {
  assert.equal(normalizeHabitName('  한 글자씩 공부  '), '한 글자씩 공부')
  assert.equal(normalizeHabitName('😀'.repeat(30)), '😀'.repeat(30))
  assert.equal(getHabitNameError('가'), '')
  assert.notEqual(getHabitNameError('   '), '')
  assert.throws(() => normalizeHabitName('😀'.repeat(31)), /1~30/)
  assert.throws(() => normalizeHabitName(''), /1~30/)
})

test('GET은 전달된 studyId와 signal을 사용하고 서버 date/checked를 보존한다', async () => {
  const payload = { date: '2026-12-09', habits: [{ ...habit, checked: true }] }
  const captured = mockResponse(payload)
  const controller = new AbortController()
  assert.deepEqual(await getHabits(42, controller.signal), payload)
  assert.equal(captured().method, 'get')
  assert.equal(captured().url, '/studies/42/habits')
  assert.equal(captured().signal, controller.signal)
})

test('POST는 name을 trim한 JSON으로 전송한다', async () => {
  const captured = mockResponse(habit, 201)
  assert.deepEqual(await createHabit(42, '  영단어 30개  '), habit)
  assert.equal(captured().method, 'post')
  assert.equal(captured().url, '/studies/42/habits')
  assert.deepEqual(JSON.parse(captured().data), { name: '영단어 30개' })
  assert.equal(captured().headers.get('Content-Type'), 'application/json')
})

test('PATCH는 습관 ID와 수정한 name을 전송한다', async () => {
  const captured = mockResponse({ ...habit, name: '영단어 50개' })
  await updateHabit(42, 7, ' 영단어 50개 ')
  assert.equal(captured().method, 'patch')
  assert.equal(captured().url, '/studies/42/habits/7')
  assert.deepEqual(JSON.parse(captured().data), { name: '영단어 50개' })
})

test('숨김 DELETE는 204의 빈 본문을 사용하지 않는다', async () => {
  const captured = mockResponse('', 204)
  assert.equal(await deleteHabit(42, 7), undefined)
  assert.equal(captured().method, 'delete')
  assert.equal(captured().url, '/studies/42/habits/7')
})

test('체크는 본문 없는 PUT, 해제는 본문 없는 DELETE를 사용한다', async () => {
  let captured = mockResponse({ habitId: 7, date: '2026-12-10', checked: true })
  assert.equal((await setHabitChecked(42, 7, true)).checked, true)
  assert.equal(captured().method, 'put')
  assert.equal(captured().url, '/studies/42/habits/7/check')
  assert.equal(captured().data, undefined)
  captured = mockResponse({ habitId: 7, date: '2026-12-10', checked: false })
  assert.equal((await setHabitChecked(42, 7, false)).checked, false)
  assert.equal(captured().method, 'delete')
  assert.equal(captured().data, undefined)
})

test('형식이 잘못된 조회 응답은 화면에 넣지 않는다', async () => {
  mockResponse({ habits: [habit] })
  await assert.rejects(getHabits(42), /응답 형식/)
  mockResponse({ date: '2026-12-09', habits: [{ ...habit, checked: undefined }] })
  await assert.rejects(getHabits(42), /응답 형식/)
})

test('1~30자 검증 실패 시 생성 요청을 보내지 않는다', async () => {
  const captured = mockResponse(habit)
  await assert.rejects(createHabit(42, '가'.repeat(31)), /1~30/)
  assert.equal(captured(), undefined)
})

test('서버 오류의 message를 기존 Axios 인터셉터로 전달한다', async () => {
  axiosInstance.defaults.adapter = async (config) => {
    const response = { status: 400, data: { message: '서버에서 보낸 오류' }, headers: {}, config }
    throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, response)
  }
  await assert.rejects(getHabits(42), { message: '서버에서 보낸 오류' })
})

test('취소된 요청은 전송하지 않는다', async () => {
  const captured = mockResponse({ date: '2026-12-09', habits: [] })
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(getHabits(42, controller.signal), (error) => isCancel(error))
  assert.equal(captured(), undefined)
})
