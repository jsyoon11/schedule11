import React, { useState, useMemo, useEffect } from 'react';
import { LayoutGrid, List, Calendar, ChevronRight } from 'lucide-react';

// --- [유틸리티 및 로직] ---
const processSchedules = (schedules) => {
  if (!schedules.length) return [];
  const childrenMap = {};
  const itemMap = {};
  
  schedules.forEach(item => {
    itemMap[item.id] = item;
    const pid = item.parentId || 'root';
    if (!childrenMap[pid]) childrenMap[pid] = [];
    childrenMap[pid].push(item);
  });

  const result = [];
  const traverse = (parentId, depth) => {
    const children = childrenMap[parentId];
    if (children) {
      children.sort((a, b) => a.start.localeCompare(b.start));
      children.forEach(item => {
        result.push({ ...item, depth });
        traverse(item.id, depth + 1);
      });
    }
  };
  traverse('root', 0);
  return result;
};

// --- [메인 컴포넌트] ---
const App = () => {
  // 데이터 로드
  const [schedules, setSchedules] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pro_schedule_data')) || [];
    } catch { return []; }
  });
  
  const [nextId, setNextId] = useState(() => {
    try {
      return parseInt(localStorage.getItem('pro_schedule_next_id'), 10) || 1;
    } catch { return 1; }
  });

  const [viewMode, setViewMode] = useState('table');
  
  // 입력 폼 상태
  const [formData, setFormData] = useState({ title: '', start: '', end: '', memo: '', parentId: '' });

  // 저장 효과
  useEffect(() => {
    localStorage.setItem('pro_schedule_data', JSON.stringify(schedules));
    localStorage.setItem('pro_schedule_next_id', nextId.toString());
  }, [schedules, nextId]);

  // 핸들러
  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.start > formData.end) return alert("종료일 확인 필요");
    
    const newSchedule = {
      id: nextId,
      ...formData,
      parentId: formData.parentId ? parseInt(formData.parentId) : null
    };
    
    setSchedules([...schedules, newSchedule]);
    setNextId(nextId + 1);
    setFormData({ title: '', start: '', end: '', memo: '', parentId: '' });
  };

  const handleDelete = (id) => {
    if(window.confirm("삭제하시겠습니까?")) {
      setSchedules(prev => prev.filter(item => item.id !== id).map(item => 
        item.parentId === id ? { ...item, parentId: null } : item
      ));
    }
  };

  const processedData = useMemo(() => processSchedules(schedules), [schedules]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20 font-sans">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-2">
          <div className="bg-primary-50 p-2 rounded-lg">
            <LayoutGrid className="w-6 h-6 text-primary-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Pro Schedule Manager</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* 입력 폼 */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-1">
              <label className="block text-xs font-semibold text-gray-500 mb-1">스케줄명</label>
              <input required type="text" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">시작일</label>
              <input required type="date" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.start} onChange={e => setFormData({...formData, start: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">종료일</label>
              <input required type="date" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.end} onChange={e => setFormData({...formData, end: e.target.value})} />
            </div>
             <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">연계 일정</label>
              <select className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                value={formData.parentId} onChange={e => setFormData({...formData, parentId: e.target.value})}>
                <option value="">없음 (독립)</option>
                {schedules.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <button type="submit" className="bg-primary-600 text-white font-bold p-2.5 rounded-lg hover:bg-primary-700 transition w-full h-[42px]">
              등록
            </button>
            <div className="lg:col-span-5">
              <input placeholder="메모를 입력하세요" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                value={formData.memo} onChange={e => setFormData({...formData, memo: e.target.value})} />
            </div>
          </form>
        </section>

        {/* 뷰 전환 버튼 */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">일정 목록</h2>
          <div className="flex bg-white rounded-lg p-1 border border-gray-200">
            <button onClick={() => setViewMode('table')} className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium ${viewMode === 'table' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}>
              <List className="w-4 h-4 mr-1.5" />테이블
            </button>
            <button onClick={() => setViewMode('gantt')} className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium ${viewMode === 'gantt' ? 'bg-primary-50 text-primary-700' : 'text-gray-500'}`}>
              <Calendar className="w-4 h-4 mr-1.5" />타임바
            </button>
          </div>
        </div>

        {/* 뷰어 영역 */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[300px]">
          {processedData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <Calendar className="w-12 h-12 mb-2 opacity-20" />
              <p>등록된 일정이 없습니다.</p>
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                  <tr>
                    <th className="px-6 py-3 w-1/3">스케줄명</th>
                    <th className="px-6 py-3">기간</th>
                    <th className="px-6 py-3">메모</th>
                    <th className="px-6 py-3 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {processedData.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50 group">
                      <td className="px-6 py-3">
                        <div style={{ paddingLeft: item.depth * 20 }} className="flex items-center">
                          {item.depth > 0 && <span className="text-gray-300 mr-2">└</span>}
                          <span className="font-medium text-gray-900">{item.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-gray-600 font-mono text-xs">{item.start} ~ {item.end}</td>
                      <td className="px-6 py-3 text-gray-500">{item.memo}</td>
                      <td className="px-6 py-3 text-right">
                        <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600 text-xs underline opacity-0 group-hover:opacity-100">삭제</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 overflow-x-auto">
              <div className="mb-4 flex justify-between text-xs text-gray-400 border-b pb-2">
                <span>전체 기간 보기</span>
              </div>
              <div className="space-y-2">
                {processedData.map(item => {
                  const allStart = new Date(Math.min(...processedData.map(d => new Date(d.start))));
                  const allEnd = new Date(Math.max(...processedData.map(d => new Date(d.end))));
                  const total = (allEnd - allStart) || 1;
                  const currentStart = new Date(item.start);
                  const currentEnd = new Date(item.end);
                  
                  const left = ((currentStart - allStart) / total) * 100;
                  const width = Math.max(((currentEnd - currentStart) / total) * 100, 5); // 최소 너비 보장

                  return (
                    <div key={item.id} className="flex items-center text-sm h-8 hover:bg-gray-50 rounded">
                      <div className="w-48 flex-shrink-0 truncate pr-4 text-gray-700 font-medium pl-2" style={{ paddingLeft: item.depth * 15 + 8 }}>
                         {item.depth > 0 && '└ '}{item.title}
                      </div>
                      <div className="flex-grow relative h-6 bg-gray-100 rounded-md">
                        <div className={`absolute h-full rounded-md shadow-sm flex items-center px-2 text-xs text-white overflow-hidden whitespace-nowrap transition-all
                          ${item.depth === 0 ? 'bg-primary-500' : 'bg-indigo-400'}`}
                          style={{ left: `${left}%`, width: `${width}%` }}>
                          {item.start} ~ {item.end}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;