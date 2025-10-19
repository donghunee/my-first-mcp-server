/**
 * 🌤️ 날씨 조회 MCP 서버
 * 더미 데이터를 사용하여 오늘의 날씨 정보를 제공합니다.
 * 
 * 실행: npm run dev
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { z } from "zod"

// 날씨 데이터 타입 정의
interface WeatherData {
	city: string
	temperature: number
	humidity: number
	condition: string
	windSpeed: number
	description: string
}

// 더미 날씨 데이터 생성 함수
function generateWeatherData(city: string): WeatherData {
	const conditions = [
		{ condition: "맑음", description: "화창한 날씨입니다" },
		{ condition: "흐림", description: "구름이 많은 날씨입니다" },
		{ condition: "비", description: "비가 내리고 있습니다" },
		{ condition: "눈", description: "눈이 내리고 있습니다" },
		{ condition: "안개", description: "안개가 끼어 있습니다" }
	]
	
	const randomCondition = conditions[Math.floor(Math.random() * conditions.length)]
	
	return {
		city,
		temperature: Math.floor(Math.random() * 35) - 5, // -5°C ~ 30°C
		humidity: Math.floor(Math.random() * 60) + 30, // 30% ~ 90%
		condition: randomCondition.condition,
		windSpeed: Math.floor(Math.random() * 20) + 1, // 1 ~ 20 km/h
		description: randomCondition.description
	}
}

// 한국 주요 도시 목록
const koreanCities = [
	"서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종",
	"수원", "고양", "용인", "성남", "청주", "전주", "안산", "천안",
	"포항", "창원", "제주", "춘천"
]

// 설정 스키마
export const configSchema = z.object({
	debug: z.boolean().default(false).describe("Enable debug logging"),
})

export default function createServer({
	config,
}: {
	config: z.infer<typeof configSchema>
}) {
	const server = new McpServer({
		name: "Weather MCP Server",
		version: "1.0.0",
	})

	// 날씨 조회 도구
	server.registerTool(
		"get-weather",
		{
			title: "날씨 조회",
			description: "지정된 도시의 현재 날씨 정보를 조회합니다",
			inputSchema: { 
				city: z.string().describe("날씨를 조회할 도시명 (예: 서울, 부산, 대구)") 
			},
		},
		async ({ city }) => {
			// 입력된 도시가 한국 도시 목록에 있는지 확인
			if (!koreanCities.includes(city)) {
				return {
					content: [{ 
						type: "text", 
						text: `죄송합니다. "${city}"는 지원하지 않는 도시입니다.\n\n지원 도시 목록:\n${koreanCities.join(", ")}` 
					}],
				}
			}

			const weather = generateWeatherData(city)
			
			const weatherReport = `🌤️ ${weather.city} 날씨 정보

📍 도시: ${weather.city}
🌡️ 온도: ${weather.temperature}°C
💧 습도: ${weather.humidity}%
☁️ 날씨: ${weather.condition}
💨 바람: ${weather.windSpeed} km/h
📝 상세: ${weather.description}

※ 이 정보는 더미 데이터입니다.`

			return {
				content: [{ type: "text", text: weatherReport }],
			}
		},
	)

	// 지원 도시 목록 조회 도구
	server.registerTool(
		"list-cities",
		{
			title: "지원 도시 목록",
			description: "날씨 조회가 가능한 도시 목록을 표시합니다",
			inputSchema: {},
		},
		async () => {
			const cityList = `🏙️ 날씨 조회 지원 도시 목록

${koreanCities.map((city, index) => `${index + 1}. ${city}`).join("\n")}

총 ${koreanCities.length}개 도시를 지원합니다.
사용법: get-weather 도구에 도시명을 입력하세요.`

			return {
				content: [{ type: "text", text: cityList }],
			}
		},
	)

	// 날씨 정보 리소스
	server.registerResource(
		"weather-info",
		"weather://info",
		{
			title: "날씨 서비스 정보",
			description: "날씨 MCP 서버에 대한 정보",
		},
		async uri => ({
			contents: [
				{
					uri: uri.href,
					text: `날씨 MCP 서버 v1.0.0

이 서버는 한국 주요 도시의 날씨 정보를 더미 데이터로 제공합니다.

지원 기능:
- get-weather: 특정 도시의 날씨 조회
- list-cities: 지원 도시 목록 확인

지원 도시: ${koreanCities.length}개 도시
데이터 타입: 더미 데이터 (실제 날씨 정보 아님)`,
					mimeType: "text/plain",
				},
			],
		}),
	)

	return server.server
}
