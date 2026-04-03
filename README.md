$readme = @"
# IA Map v2.0

인사관리 시스템 데이터 흐름 시각화 컴포넌트

## 기능
- 시스템 간 데이터 연결 구성
- 드래그 앤 드롭으로 시스템 배치
- 실시간 로컬 스토리지 저장

## 사용법

\`\`\`jsx
import IaMap from './src/ia-map_ver2';

export default function App() {
  return <IaMap />;
}
\`\`\`

## 시스템 구성
- HR (인사관리)
- Leave (연차)
- Bid (입찰)
- Deploy (배치)
- PQ (자격)

## License
MIT
"@

$readme | Out-File -Encoding UTF8 "README.md"