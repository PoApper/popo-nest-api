// 서버 코드가 프로세스 TZ에 기대지 않는지 확인하려고, 운영(UTC)도 서비스 시간대(KST)도 아닌 TZ에서 테스트한다.
module.exports = () => {
  process.env.TZ = 'America/Los_Angeles';
};
