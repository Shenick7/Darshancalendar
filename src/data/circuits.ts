/**
 * Short temple circuits that pilgrims often combine, using only temples that have
 * their own entry on Darshan Slot. Each circuit is a suggested order, nothing more:
 * the planner below gives one day per temple and every date can be changed.
 */
export interface Circuit {
  id: string
  /** Temple ids in visiting order. At most the planner's MAX_STOPS. */
  templeIds: string[]
}

export const CIRCUITS: Circuit[] = [
  { id: 'andhra', templeIds: ['tirumala', 'srisailam'] },
  { id: 'tamil-nadu', templeIds: ['meenakshi', 'rameswaram'] },
  { id: 'kerala', templeIds: ['guruvayur', 'padmanabhaswamy'] },
  { id: 'mp-jyotirlinga', templeIds: ['mahakal', 'omkareshwar'] },
  { id: 'gujarat', templeIds: ['somnath', 'dwarka'] },
  { id: 'kashi-ayodhya', templeIds: ['kashi', 'ayodhya'] },
]
