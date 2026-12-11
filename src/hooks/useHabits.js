import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { createHabit, deleteHabit, getHabits, setHabitChecked, updateHabit } from '../api/habits'

const emptyState = (studyId, loading = false) => ({
  studyId,
  date: '',
  habits: [],
  loading,
  error: '',
  hasLoaded: false,
})
const messageOf = (error) => error?.message || '요청을 처리하지 못했어요. 다시 시도해 주세요.'

export default function useHabits(studyId) {
  const ready = studyId != null && String(studyId).trim() !== ''
  const [state, setState] = useState(() => emptyState(studyId, ready))
  const [pendingAction, setPendingAction] = useState(null)
  const [mutationError, setMutationError] = useState('')
  const scopeRef = useRef(null)

  const isCurrent = useCallback((scope) => scope.active && scopeRef.current === scope, [])

  const load = useCallback(
    async (scope) => {
      scope.queryController?.abort()
      const controller = new AbortController()
      scope.queryController = controller
      scope.loading = true
      if (isCurrent(scope)) setState((current) => ({ ...current, loading: true, error: '' }))

      try {
        const data = await getHabits(scope.studyId, controller.signal)
        if (!isCurrent(scope) || controller.signal.aborted || scope.queryController !== controller)
          return false
        scope.loaded = true
        setState({
          studyId: scope.studyId,
          date: data.date,
          habits: data.habits,
          loading: false,
          error: '',
          hasLoaded: true,
        })
        return true
      } catch (error) {
        if (
          isCurrent(scope) &&
          !controller.signal.aborted &&
          !axios.isCancel(error) &&
          scope.queryController === controller
        ) {
          // 기존 목록은 유지하므로 갱신 실패 후에도 저장된 내용을 잃지 않습니다.
          setState((current) => ({ ...current, loading: false, error: messageOf(error) }))
        }
        return false
      } finally {
        if (scope.queryController === controller) scope.loading = false
      }
    },
    [isCurrent],
  )

  useEffect(() => {
    const scope = { studyId, active: true, busy: false, loaded: false, loading: false }
    scopeRef.current = scope
    setState(emptyState(studyId, ready))
    setPendingAction(null)
    setMutationError('')
    if (ready) void load(scope)

    return () => {
      scope.active = false
      scope.queryController?.abort()
      scope.mutationController?.abort()
    }
  }, [studyId, ready, load])

  const retry = useCallback(() => {
    const scope = scopeRef.current
    if (
      !scope ||
      !isCurrent(scope) ||
      scope.studyId !== studyId ||
      !ready ||
      scope.busy ||
      scope.loading
    )
      return
    void load(scope)
  }, [studyId, ready, load, isCurrent])

  async function mutate(type, habitId, request, commit) {
    const scope = scopeRef.current
    // React가 다음 렌더를 하기 전 연속 클릭도 ref로 막습니다.
    if (
      !scope ||
      !isCurrent(scope) ||
      scope.studyId !== studyId ||
      !scope.loaded ||
      scope.loading ||
      scope.busy
    )
      return false
    scope.busy = true
    scope.mutationController = new AbortController()
    setPendingAction({ type, habitId })
    setMutationError('')

    try {
      const result = await request(scope.mutationController.signal)
      if (!isCurrent(scope) || scope.mutationController.signal.aborted) return false
      // 변경 응답을 먼저 반영합니다. 뒤이은 GET이 실패해도 성공한 변경은 유지됩니다.
      setState((current) =>
        isCurrent(scope) && current.studyId === scope.studyId ? commit(current, result) : current,
      )
      // 서버의 오늘 날짜와 checked를 다시 받습니다. 클라이언트 날짜로 추정하지 않습니다.
      await load(scope)
      return isCurrent(scope)
    } catch (error) {
      if (isCurrent(scope) && !scope.mutationController.signal.aborted && !axios.isCancel(error)) {
        setMutationError(messageOf(error))
      }
      return false
    } finally {
      scope.busy = false
      if (isCurrent(scope)) setPendingAction(null)
    }
  }

  function saveHabit(name, habitId = null) {
    const editing = habitId != null
    return mutate(
      editing ? 'rename' : 'create',
      habitId,
      (signal) =>
        editing ? updateHabit(studyId, habitId, name, signal) : createHabit(studyId, name, signal),
      (current, habit) => ({
        ...current,
        habits: editing
          ? current.habits.map((item) => (item.id === habit.id ? habit : item))
          : [...current.habits, habit],
      }),
    )
  }

  function hideHabit(habitId) {
    return mutate(
      'hide',
      habitId,
      (signal) => deleteHabit(studyId, habitId, signal),
      (current) => ({ ...current, habits: current.habits.filter((habit) => habit.id !== habitId) }),
    )
  }

  function toggleHabit(habit) {
    return mutate(
      'check',
      habit.id,
      (signal) => setHabitChecked(studyId, habit.id, !habit.checked, signal),
      (current, result) => ({
        ...current,
        date: result.date,
        habits: current.habits.map((item) =>
          item.id === result.habitId ? { ...item, checked: result.checked } : item,
        ),
      }),
    )
  }

  const current = state.studyId === studyId ? state : emptyState(studyId, ready)
  return {
    ...current,
    ready,
    pendingAction: state.studyId === studyId ? pendingAction : null,
    mutationError: state.studyId === studyId ? mutationError : '',
    busy: current.loading || pendingAction !== null || !ready,
    retry,
    saveHabit,
    hideHabit,
    toggleHabit,
    clearMutationError: () => setMutationError(''),
  }
}
