/**
 * First-visit walkthroughs: the steps a first-time pilgrim meets, in order,
 * written in our own words from each temple's own published pages.
 * Only facts those pages state are used. Kept apart from the temple data files.
 */

export type WalkIcon = 'arrive' | 'card' | 'locker' | 'shoes' | 'head' | 'wash' | 'trek' | 'queue' | 'darshan' | 'prasad' | 'help'

export interface WalkStep {
  icon: WalkIcon
  text: string
}

export interface WalkSource {
  label: string
  url: string
  checkedOn: string
}

export interface Walkthrough {
  templeId: string
  steps: WalkStep[]
  sources: WalkSource[]
}

export const WALKTHROUGHS: Walkthrough[] = [
  {
    templeId: 'tirumala',
    steps: [
      { icon: 'wash', text: 'Bathe and wear clean clothes before you go in. TTD also asks pilgrims to bathe in the Swami Pushkarini and worship Sri Bhu Varaha Swamy first.' },
      { icon: 'shoes', text: 'Leave your footwear behind: none is allowed in or around the temple, and no caps, helmets or hats inside.' },
      { icon: 'queue', text: 'For free Sarva Darshan, enter through the Vaikuntam Queue Complex and wait in its halls until your turn.' },
      { icon: 'prasad', text: 'While you wait, TTD serves free annaprasadam, milk, coffee and tea at intervals, with drinking water, toilets and medical help.' },
      { icon: 'darshan', text: 'Wait for your turn and do not rush. Put offerings only in the Hundi, and do not carry much jewellery or cash.' },
      { icon: 'prasad', text: 'Keep the prasadam and teertham you are given; TTD asks pilgrims not to throw it away.' },
    ],
    sources: [
      { label: 'TTD, tirumala.org (Sarva Darshan)', url: 'https://tirumala.org/Sarvadarshanam.aspx', checkedOn: '2026-12-27' },
      { label: "TTD, tirumala.org (Do's and Don'ts)", url: 'https://tirumala.org/Dos_Donot.aspx', checkedOn: '2026-12-27' },
    ],
  },
  {
    templeId: 'vaishno-devi',
    steps: [
      { icon: 'card', text: 'Register at the designated counters in Katra for your yatra card before you start. No one goes beyond the Banganga check post without it.' },
      { icon: 'locker', text: 'Travel light. Leave extra luggage in the cloak rooms, and carry only water, light snacks, medicines, photo ID and the yatra card.' },
      { icon: 'trek', text: 'Keep to the marked track, wear shoes with good grip, carry a raincoat, and rest only at the shelters. Do not set out in bad weather.' },
      { icon: 'locker', text: 'At Bhawan, put your belongings other than cash and offerings in the free cloak rooms before darshan.' },
      { icon: 'queue', text: 'Follow the announcements at Bhawan, wait for your turn and do not crowd the gates.' },
      { icon: 'darshan', text: 'Only cash and selected offerings go into the Holy Cave. Coconuts are left in the main waiting hall against a token.' },
      { icon: 'help', text: 'Bhairon temple darshan comes after darshan at the Holy Cave. The Shrine Board helpline is 1800-180-7212.' },
    ],
    sources: [
      { label: 'Shrine Board, maavaishnodevi.org (FAQ)', url: 'https://maavaishnodevi.org/faq', checkedOn: '2026-12-27' },
      { label: "Shrine Board, maavaishnodevi.org (Do's and Don'ts)", url: 'https://www.maavaishnodevi.org/blog/dos-donts', checkedOn: '2026-12-27' },
    ],
  },
  {
    templeId: 'shirdi',
    steps: [
      { icon: 'arrive', text: 'When you reach the Shirdi bus stand, the Sansthan reception centre there can help you.' },
      { icon: 'locker', text: 'Sansthan lockers for your belongings are available at a nominal charge.' },
      { icon: 'queue', text: 'The darshan queue starts near the first-aid centre. Sansthan security can show you the way.' },
      { icon: 'card', text: 'Aarti and VIP darshan passes are booked on online.sai.org.in, in the Sansthan app, or at the PRO office in Shirdi.' },
      { icon: 'prasad', text: 'The Sansthan Prasadalaya is open from 10 AM to 10 PM.' },
      { icon: 'help', text: 'Vendors around the temple are not part of the Sansthan, so agree the price first. If someone in your group is lost, go to the announcement centre near gate 3.' },
    ],
    sources: [{ label: 'Shri Saibaba Sansthan, sai.org.in (FAQ)', url: 'https://sai.org.in/en/faq', checkedOn: '2026-12-27' }],
  },
  {
    templeId: 'kashi',
    steps: [
      { icon: 'locker', text: 'Phones and other items are not allowed inside. Free lockers are at Mandir Chauk, the YSK centres and the helpdesk.' },
      { icon: 'arrive', text: 'Coming up from the Ganga ghat, you enter by Gate 1. The helpdesk is near Gate 4.' },
      { icon: 'head', text: 'There is no dress code for darshan, but the temple asks visitors to wear decent clothes.' },
      { icon: 'queue', text: 'For Mangala Aarti, enter by Gate 1. For the other aartis, any gate is fine.' },
      { icon: 'darshan', text: 'Sugam Darshan (₹300 a person) takes you near the sanctum with a Shastri, without the queue, and includes a locker and a prasad box.' },
    ],
    sources: [
      {
        label: 'Shri Kashi Vishwanath temple trust, shrikashivishwanath.org (FAQ)',
        url: 'https://www.shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf',
        checkedOn: '2026-12-27',
      },
    ],
  },
  {
    templeId: 'golden-temple',
    steps: [
      { icon: 'shoes', text: 'Take off your shoes, and wash your feet if they are dirty, before you enter.' },
      { icon: 'head', text: 'Cover your head. No one sits bare-headed in the congregation.' },
      { icon: 'help', text: 'Do not carry tobacco or other intoxicants.' },
      { icon: 'darshan', text: 'Everyone may enter for darshan, whatever their country, religion or caste. On entering, bow first before Guru Granth Sahib.' },
      { icon: 'darshan', text: 'Sit on the floor with the congregation, not on a cushion, chair or raised seat.' },
    ],
    sources: [{ label: 'SGPC, sgpc.net (Sikh Rehat Maryada)', url: 'https://old.sgpc.net/sikhism/gurdwara.asp', checkedOn: '2026-12-27' }],
  },
]

export function walkthroughFor(templeId: string): Walkthrough | undefined {
  return WALKTHROUGHS.find((walk) => walk.templeId === templeId)
}
