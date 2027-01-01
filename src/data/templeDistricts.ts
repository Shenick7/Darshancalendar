/**
 * Static state and district names used only to match official NDMA SACHET alerts
 * to a temple's area. Names follow current district lists, with older names kept
 * as aliases where alerts still use them. No forecast or warning text lives here.
 *
 * Kept free of runtime imports so Node (prerender and tests) can load it directly.
 */

export interface TempleDistrict {
  templeId: string
  state: string
  /** Current district names, plus well-known older names. */
  districts: string[]
  /** Extra place names that appear in official alerts for this temple's area. */
  aliases: string[]
}

export const TEMPLE_DISTRICTS: TempleDistrict[] = [
  { templeId: 'tirumala', state: 'Andhra Pradesh', districts: ['Tirupati'], aliases: ['Tirumala', 'Chittoor'] },
  { templeId: 'ayodhya', state: 'Uttar Pradesh', districts: ['Ayodhya', 'Faizabad'], aliases: ['Ayodhya'] },
  { templeId: 'kashi', state: 'Uttar Pradesh', districts: ['Varanasi'], aliases: ['Kashi', 'Banaras', 'Benares'] },
  { templeId: 'mahakal', state: 'Madhya Pradesh', districts: ['Ujjain'], aliases: [] },
  { templeId: 'shirdi', state: 'Maharashtra', districts: ['Ahilyanagar', 'Ahmednagar'], aliases: ['Shirdi'] },
  { templeId: 'vaishno-devi', state: 'Jammu and Kashmir', districts: ['Reasi'], aliases: ['Katra'] },
  { templeId: 'sabarimala', state: 'Kerala', districts: ['Pathanamthitta'], aliases: ['Sabarimala'] },
  { templeId: 'somnath', state: 'Gujarat', districts: ['Gir Somnath'], aliases: ['Somnath', 'Prabhas Patan', 'Veraval'] },
  { templeId: 'jagannath', state: 'Odisha', districts: ['Puri'], aliases: [] },
  { templeId: 'rameswaram', state: 'Tamil Nadu', districts: ['Ramanathapuram'], aliases: ['Rameswaram', 'Ramnad'] },
  { templeId: 'meenakshi', state: 'Tamil Nadu', districts: ['Madurai'], aliases: [] },
  { templeId: 'padmanabhaswamy', state: 'Kerala', districts: ['Thiruvananthapuram'], aliases: ['Trivandrum'] },
  { templeId: 'guruvayur', state: 'Kerala', districts: ['Thrissur'], aliases: ['Guruvayur', 'Trichur'] },
  { templeId: 'siddhivinayak', state: 'Maharashtra', districts: ['Mumbai', 'Mumbai City', 'Mumbai Suburban'], aliases: ['Bombay'] },
  { templeId: 'kedarnath-badrinath', state: 'Uttarakhand', districts: ['Rudraprayag', 'Chamoli'], aliases: ['Kedarnath', 'Badrinath'] },
  { templeId: 'golden-temple', state: 'Punjab', districts: ['Amritsar'], aliases: [] },
  { templeId: 'kamakhya', state: 'Assam', districts: ['Kamrup Metropolitan', 'Kamrup Metro'], aliases: ['Guwahati', 'Kamakhya'] },
  { templeId: 'khatu-shyam', state: 'Rajasthan', districts: ['Sikar'], aliases: ['Khatu'] },
  { templeId: 'dwarka', state: 'Gujarat', districts: ['Devbhumi Dwarka'], aliases: ['Dwarka'] },
  { templeId: 'banke-bihari', state: 'Uttar Pradesh', districts: ['Mathura'], aliases: ['Vrindavan'] },
  { templeId: 'srisailam', state: 'Andhra Pradesh', districts: ['Nandyal'], aliases: ['Srisailam', 'Kurnool'] },
  { templeId: 'omkareshwar', state: 'Madhya Pradesh', districts: ['Khandwa'], aliases: ['Omkareshwar', 'East Nimar'] },
  { templeId: 'amarnath', state: 'Jammu and Kashmir', districts: ['Anantnag', 'Ganderbal'], aliases: ['Pahalgam', 'Baltal'] },
  { templeId: 'palitana', state: 'Gujarat', districts: ['Bhavnagar'], aliases: ['Palitana'] },
  { templeId: 'girnar', state: 'Gujarat', districts: ['Junagadh'], aliases: ['Girnar'] },
  { templeId: 'shankheshwar', state: 'Gujarat', districts: ['Patan'], aliases: ['Shankheshwar'] },
  { templeId: 'taranga', state: 'Gujarat', districts: ['Mehsana', 'Mahesana'], aliases: ['Taranga'] },
  { templeId: 'mahudi', state: 'Gujarat', districts: ['Gandhinagar'], aliases: ['Mahudi'] },
  { templeId: 'ranakpur', state: 'Rajasthan', districts: ['Pali'], aliases: ['Ranakpur'] },
  { templeId: 'dilwara', state: 'Rajasthan', districts: ['Sirohi'], aliases: ['Mount Abu', 'Dilwara'] },
  { templeId: 'nakoda', state: 'Rajasthan', districts: ['Balotra', 'Barmer'], aliases: ['Nakoda', 'Mewanagar'] },
  { templeId: 'lodurva', state: 'Rajasthan', districts: ['Jaisalmer'], aliases: ['Lodurva'] },
  { templeId: 'shri-mahavirji', state: 'Rajasthan', districts: ['Karauli'], aliases: ['Shri Mahavirji', 'Mahavirji'] },
  { templeId: 'sammed-shikharji', state: 'Jharkhand', districts: ['Giridih'], aliases: ['Madhuban', 'Shikharji', 'Parasnath'] },
  { templeId: 'pavapuri', state: 'Bihar', districts: ['Nalanda'], aliases: ['Pawapuri', 'Pavapuri'] },
  { templeId: 'rajgir-kundalpur', state: 'Bihar', districts: ['Nalanda'], aliases: ['Rajgir'] },
  { templeId: 'hastinapur', state: 'Uttar Pradesh', districts: ['Meerut'], aliases: ['Hastinapur'] },
  { templeId: 'shravanabelagola', state: 'Karnataka', districts: ['Hassan'], aliases: ['Shravanabelagola'] },
  { templeId: 'moodbidri', state: 'Karnataka', districts: ['Dakshina Kannada'], aliases: ['Moodbidri', 'Moodabidri'] },
  { templeId: 'kulpakji', state: 'Telangana', districts: ['Yadadri Bhuvanagiri'], aliases: ['Kolanupaka', 'Kulpak', 'Yadadri'] },
  { templeId: 'kundalpur-mp', state: 'Madhya Pradesh', districts: ['Damoh'], aliases: ['Kundalpur'] },
  { templeId: 'sonagiri', state: 'Madhya Pradesh', districts: ['Datia'], aliases: ['Sonagir', 'Sonagiri'] },
  { templeId: 'khajuraho-jain', state: 'Madhya Pradesh', districts: ['Chhatarpur'], aliases: ['Khajuraho'] },
  { templeId: 'bawangaja', state: 'Madhya Pradesh', districts: ['Barwani'], aliases: ['Bawangaja'] },
  { templeId: 'muktagiri', state: 'Madhya Pradesh', districts: ['Betul'], aliases: ['Muktagiri'] },
]

const BY_ID = new Map(TEMPLE_DISTRICTS.map((entry) => [entry.templeId, entry]))

export function templeDistrictFor(templeId: string): TempleDistrict | undefined {
  return BY_ID.get(templeId)
}

/** State names as alerts write them, including older or shortened forms. */
export const STATE_ALIASES: Record<string, string[]> = {
  'Andhra Pradesh': ['Andhra Pradesh', 'Andhra'],
  'Uttar Pradesh': ['Uttar Pradesh'],
  'Madhya Pradesh': ['Madhya Pradesh'],
  Maharashtra: ['Maharashtra'],
  'Jammu and Kashmir': ['Jammu and Kashmir', 'Jammu & Kashmir', 'Jammu and Kashmīr', 'J&K'],
  Kerala: ['Kerala'],
  Gujarat: ['Gujarat'],
  Odisha: ['Odisha', 'Orissa'],
  'Tamil Nadu': ['Tamil Nadu', 'Tamilnadu'],
  Uttarakhand: ['Uttarakhand', 'Uttaranchal'],
  Punjab: ['Punjab'],
  Assam: ['Assam'],
  Rajasthan: ['Rajasthan'],
  Jharkhand: ['Jharkhand'],
  Bihar: ['Bihar'],
  Karnataka: ['Karnataka'],
  Telangana: ['Telangana'],
}
