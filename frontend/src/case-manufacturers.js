export const manufacturerDetails = {
  guangri: { wordmark: 'GUANGRI', shortName: '廣日', intro: 'grIntro', company: 'grCompany', profile: 'grProfile' },
  ife: { wordmark: 'IFE', shortName: '快意', intro: 'ifeIntro', company: 'ifeCompany', profile: 'ifeProfile' },
  lingwang: { wordmark: 'MIDEA · LINVOL', shortName: '美的菱王', intro: 'lwIntro', company: 'lwCompany', profile: 'lwProfile' },
}

export const manufacturers = Object.keys(manufacturerDetails)
export const manufacturerWordmarks = Object.values(manufacturerDetails).map(item => item.wordmark).join(' · ')
