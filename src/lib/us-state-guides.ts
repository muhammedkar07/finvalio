/**
 * Unique, state-specific 2026–2027 payroll, local tax, mandatory withholding,
 * and economic editorial profiles for all 50 US states and Washington, D.C.
 * Eliminates thin-content risk on state paycheck pages by providing genuinely
 * distinct local tax rules, metro context, and retirement tax treatment.
 */
export interface UsStateEditorialGuide {
  majorMetros: string;
  localAndPayrollNotes: string;
  retirementAndDeductionNotes: string;
  relocationAndEconomyNotes: string;
}

export const US_STATE_GUIDES: Record<string, UsStateEditorialGuide> = {
  alabama: {
    majorMetros: "Birmingham, Huntsville, Mobile, and Montgomery",
    localAndPayrollNotes:
      "Several Alabama municipalities—including Birmingham (1.0%), Bessemer (1.0%), Gadsden (2.0%), and Auburn (1.0%)—levy local occupational taxes directly on W-2 wages earned inside city limits.",
    retirementAndDeductionNotes:
      "Alabama uniquely permits residents to deduct 100% of federal income taxes paid when computing state taxable income, which lowers the real effective state burden compared to the headline 5.0% top bracket. Traditional defined-benefit pensions and Social Security are exempt, while 401(k)/IRA distributions are generally taxable above age-65 exemptions.",
    relocationAndEconomyNotes:
      "Aerospace and defense hubs in Huntsville paired with healthcare and manufacturing in Birmingham offer competitive engineering salaries against an 88 cost-of-living index and among the lowest property taxes in the nation.",
  },
  alaska: {
    majorMetros: "Anchorage, Fairbanks, and Juneau",
    localAndPayrollNotes:
      "Alaska charges 0% state personal income tax and has no statewide sales tax, though local boroughs and municipalities such as Juneau and Kenai collect local sales taxes. Employees pay standard federal IRS withholding and FICA plus a small 0.5% employee unemployment insurance contribution.",
    retirementAndDeductionNotes:
      "Because Alaska imposes zero state tax on wages, capital gains, or retirement distributions, Roth 401(k) and Roth IRA strategies are popular among high earners who may eventually retire in a taxed state. Qualifying full-year residents also receive the annual Alaska Permanent Fund Dividend (PFD), which is federally taxable.",
    relocationAndEconomyNotes:
      "Higher shipping and utility expenses push Alaska's cost of living to 125, making zero state income tax and employer remote-area pay differentials vital for sustaining real household purchasing power in energy, aviation, healthcare, and federal logistics.",
  },
  arizona: {
    majorMetros: "Phoenix, Tucson, Mesa, and Scottsdale",
    localAndPayrollNotes:
      "Arizona enforces a single 2.5% flat state income tax with zero municipal or county wage taxes anywhere in the state. Employers default W-2 withholding to 2.0% unless you submit Arizona Form A-4 electing 0.5%–3.5%.",
    retirementAndDeductionNotes:
      "Arizona conforms closely to the federal standard deduction ($16,100 Single / $32,200 Married in 2026) and fully exempts Social Security benefits. Pre-tax 401(k), 403(b), and HSA contributions reduce both federal and Arizona taxable income.",
    relocationAndEconomyNotes:
      "Rapid semiconductor manufacturing expansion around Phoenix-Chandler, along with finance and healthcare growth, draws relocations from California—where a $150,000 household often saves $6,000+ per year in state income tax alone.",
  },
  arkansas: {
    majorMetros: "Little Rock, Fayetteville–Bentonville (Northwest Arkansas), and Jonesboro",
    localAndPayrollNotes:
      "Arkansas has no local city or county personal wage taxes. Following consecutive legislative tax cuts, the top marginal income tax rate sits at 3.9%, simplifying net pay estimation across all wage tiers.",
    retirementAndDeductionNotes:
      "Social Security benefits and military retirement pay are exempt from Arkansas income tax, and residents receive an annual exemption on the first $6,000 of employer-sponsored retirement distributions. Pre-tax 401(k) deferrals lower state taxable wages directly.",
    relocationAndEconomyNotes:
      "Corporate retail, supply-chain logistics, and tech roles in Bentonville and Little Rock benefit from an 89 cost-of-living index, enabling moderate six-figure salaries to afford significantly larger housing budgets than coastal markets.",
  },
  california: {
    majorMetros: "Los Angeles, San Francisco Bay Area, San Diego, Sacramento, and San Jose",
    localAndPayrollNotes:
      "California has no local municipal personal income tax (San Francisco's payroll tax is employer-paid), but every W-2 employee pays uncapped California State Disability Insurance (CA SDI, 1.1%+ with no wage ceiling)—meaning a $250,000 earner pays $2,750+ in SDI on top of progressive state brackets up to 13.3% (14.4% effective top rate with SDI).",
    retirementAndDeductionNotes:
      "California does NOT conform to federal HSA tax-free treatment: HSA contributions and investment earnings are taxed at the California state level. Traditional 401(k) contributions, however, ARE deductible in California and provide one of the highest immediate combined marginal tax shields in the country (often 31%–37% combined federal + CA).",
    relocationAndEconomyNotes:
      "Technology, entertainment, biotech, and aerospace salaries in Silicon Valley and Southern California are among the highest globally, offsetting a 138 cost-of-living index and high housing prices.",
  },
  colorado: {
    majorMetros: "Denver, Colorado Springs, Aurora, Boulder, and Fort Collins",
    localAndPayrollNotes:
      "Colorado levies a flat 4.4% tax on federal taxable income, plus employees pay 0.45% toward Colorado's Paid Family and Medical Leave Insurance (FAMLI) program. Denver, Aurora, Greenwood Village, and Glendale also collect small flat monthly Occupational Privilege Taxes (e.g., $5.75/month in Denver).",
    retirementAndDeductionNotes:
      "Because Colorado starts from Federal Taxable Income rather than AGI, the full 2026 federal standard deduction ($16,100 Single / $32,200 Married) and all pre-tax 401(k)/HSA contributions automatically reduce Colorado state tax. Retirees aged 55–64 exclude up to $20,000 of retirement income ($24,000 at 65+, with Social Security fully exempt at 65+).",
    relocationAndEconomyNotes:
      "Aerospace, clean energy, outdoor tech, and software employers along the Front Range deliver strong salaries with a 105 cost-of-living index and lower property tax rates than neighboring plains states.",
  },
  connecticut: {
    majorMetros: "Hartford, Stamford, New Haven, and Bridgeport",
    localAndPayrollNotes:
      "Connecticut does not impose municipal wage taxes, but all W-2 employees contribute 0.5% (capped at the Social Security wage base of $184,500 in 2026) to the Connecticut Paid Leave (CTPL) program. Commuters working in New York City receive a resident credit against CT tax for NY taxes paid.",
    retirementAndDeductionNotes:
      "Connecticut's recent tax cuts lowered the bottom two brackets to 2.0% and 4.5%, though phase-outs recapture lower bracket benefits at high incomes. Pension and annuity income is increasingly exempt for qualifying AGI thresholds.",
    relocationAndEconomyNotes:
      "Insurance, financial services in Fairfield County, defense manufacturing, and Yale-anchored healthcare keep median wages high despite a 113 cost-of-living index and elevated local property taxes.",
  },
  delaware: {
    majorMetros: "Wilmington, Dover, and Newark",
    localAndPayrollNotes:
      "Delaware charges 0% state or local sales tax, which boosts after-tax spending power noticeably. However, employees who live or work inside the City of Wilmington pay an additional 1.25% local earned income wage tax on top of Delaware's progressive brackets (topping out at 6.6% above $60,000).",
    retirementAndDeductionNotes:
      "Delaware allows a $12,500 retirement income exclusion for taxpayers aged 60 and older and fully exempts Social Security benefits. Pre-tax 401(k) and HSA deferrals reduce Delaware taxable income immediately.",
    relocationAndEconomyNotes:
      "Corporate banking, chemical R&D, healthcare, and Philadelphia-corridor commuters appreciate Delaware's low property taxes, 0% sales tax, and 103 cost-of-living index.",
  },
  "district-of-columbia": {
    majorMetros: "Washington, D.C. metro core (commuters from MD and VA)",
    localAndPayrollNotes:
      "Washington, D.C. uses progressive resident brackets from 4.0% up to 10.75% (over $1M) with no separate county/city layer. Importantly, D.C. has reciprocity with Maryland and Virginia: commuters who live in VA or MD and work in D.C. pay income tax only to their state of residence, not D.C.",
    retirementAndDeductionNotes:
      "D.C. conforms to the federal standard deduction and fully exempts Social Security benefits. Traditional 401(k), TSP (Thrift Savings Plan for federal employees), and HSA deductions lower D.C. tax at marginal rates of 6.5%–8.5% for most mid-to-senior professionals.",
    relocationAndEconomyNotes:
      "Federal agencies, policy consulting, law, cybersecurity, and defense contracting anchor high household incomes against a 148 cost-of-living index.",
  },
  florida: {
    majorMetros: "Miami, Tampa, Orlando, Jacksonville, and Fort Lauderdale",
    localAndPayrollNotes:
      "Florida's state constitution explicitly bans personal income taxes at both the state and municipal levels. W-2 paychecks only show Federal IRS withholding, 6.2% Social Security (up to $184,500), and 1.45% Medicare (+0.9% above $200k single).",
    retirementAndDeductionNotes:
      "With zero state tax on salaries, bonuses, capital gains, pensions, or 401(k) withdrawals, Florida is one of the highest net-pay jurisdictions in the US. Homeowners also benefit from the Save Our Homes homestead cap limiting annual assessed property value growth to 3%.",
    relocationAndEconomyNotes:
      "Finance, hospitality, aerospace, healthcare, and remote-worker inflows have made South and Central Florida major job centers—though rising homeowners insurance premiums should be factored alongside the 103 cost-of-living index.",
  },
  georgia: {
    majorMetros: "Atlanta, Savannah, Augusta, and Athens",
    localAndPayrollNotes:
      "Georgia levies a single flat income tax rate (5.19% in 2026 under its statutory step-down toward 4.99%) with zero local municipal or county wage taxes anywhere in the state.",
    retirementAndDeductionNotes:
      "Georgia replaced personal exemptions with an expanded standard deduction ($12,000 Single / $24,000 Married Joint) plus a generous retirement income exclusion (up to $65,000 per person aged 65+). Pre-tax 401(k) and HSA deferrals directly lower Georgia tax.",
    relocationAndEconomyNotes:
      "Fortune 500 headquarters, fintech, film production, logistics, and Delta/Hartsfield-Jackson aviation hubs in Metro Atlanta combine strong compensation with a 91 cost-of-living index.",
  },
  hawaii: {
    majorMetros: "Honolulu (Oahu), Maui, Kauai, and Hawaii Island",
    localAndPayrollNotes:
      "Hawaii has no local city or county income tax, but features 12 progressive state brackets reaching 11.0% (though phased tax relief enacted for 2025–2031 is widening brackets and raising standard deductions each year). Employers may also deduct small statutory Temporary Disability Insurance (TDI) contributions.",
    retirementAndDeductionNotes:
      "Hawaii exempts Social Security and most public/private defined-benefit pensions, while taxing 401(k) and IRA withdrawals. Pre-tax 401(k) and HSA deductions yield substantial immediate state tax savings given Hawaii's steep middle-income brackets.",
    relocationAndEconomyNotes:
      "Tourism, federal military installations, healthcare, and renewable energy drive employment, while a 179 cost-of-living index—highest in the US—makes careful after-tax housing budgeting essential.",
  },
  idaho: {
    majorMetros: "Boise, Meridian, Nampa, and Idaho Falls",
    localAndPayrollNotes:
      "Idaho uses a single flat 5.695% income tax rate on taxable income above the federal standard deduction, with zero local city or county payroll income taxes.",
    retirementAndDeductionNotes:
      "Idaho matches the 2026 federal standard deduction ($16,100 Single / $32,200 Married), reducing the effective state rate on a $100k Single paycheck to roughly 4.8%. Social Security is exempt and pre-tax 401(k)/HSA contributions lower Idaho taxable income.",
    relocationAndEconomyNotes:
      "Semiconductor engineering (Micron), agribusiness, healthcare, and remote-tech relocations around Boise pair with a national-average 100 cost-of-living index.",
  },
  illinois: {
    majorMetros: "Chicago, Aurora, Naperville, Rockford, and Peoria",
    localAndPayrollNotes:
      "Illinois enforces a constitutionally mandated flat 4.95% state income tax with zero local municipal income tax—even inside the City of Chicago. Only a modest personal exemption (~$2,850 per filer) reduces taxable income, making effective rates stay close to 4.8%.",
    retirementAndDeductionNotes:
      "Illinois is unusually retirement-friendly: Social Security, 401(k) distributions, IRAs, and virtually all qualified pensions are 100% exempt from Illinois state income tax. Contributing to a traditional 401(k) while working saves 4.95% today and faces 0% IL tax in retirement if you stay in-state.",
    relocationAndEconomyNotes:
      "Chicago's diversified finance, logistics, consulting, healthcare, and tech sectors deliver top-tier urban salaries at a 93 cost-of-living index—dramatically lower than New York or San Francisco—though Cook County property taxes are elevated.",
  },
  indiana: {
    majorMetros: "Indianapolis, Fort Wayne, Evansville, and South Bend",
    localAndPayrollNotes:
      "Indiana lowered its flat state income tax to 2.95% for 2026 (scheduled to reach 2.9% in 2027), but EVERY Indiana county imposes an additional local county income tax ranging from ~1.0% to 2.9% (e.g., Marion County / Indianapolis is ~2.02%). Budget roughly 4.5%–5.5% combined state + county withholding.",
    retirementAndDeductionNotes:
      "Indiana exempts Social Security benefits and military retirement pay while taxing traditional 401(k)/IRA withdrawals. Pre-tax 401(k) and HSA deferrals reduce both state and county taxable wages.",
    relocationAndEconomyNotes:
      "Life sciences (Eli Lilly), advanced manufacturing, logistics, and sports/tech hubs around Indianapolis offer strong real purchasing power with a 91 cost-of-living index and capped residential property taxes (1% constitutional cap on homesteads).",
  },
  iowa: {
    majorMetros: "Des Moines, Cedar Rapids, Davenport, and Iowa City",
    localAndPayrollNotes:
      "Iowa fully completed its multi-year tax reform into a single 3.8% flat rate in 2025–2026. Most cities do not charge wage taxes, though certain school districts assess an income surtax on state tax liability at filing time.",
    retirementAndDeductionNotes:
      "Iowa fully exempts ALL retirement income—Social Security, 401(k), IRA, and pensions—for residents aged 55 and older. Combined with the flat 3.8% working rate, Iowa is among the most tax-efficient Midwest states for long-term savers.",
    relocationAndEconomyNotes:
      "Insurance, financial services, precision agriculture, and healthcare in Des Moines and the Iowa City corridor pair solid mid-market wages with an 89 cost-of-living index.",
  },
  kansas: {
    majorMetros: "Wichita, Overland Park, Kansas City (KS), and Topeka",
    localAndPayrollNotes:
      "Kansas streamlined its progressive tax into two brackets (5.2% and 5.58%) with zero local municipal earned income taxes. Workers living on the Kansas side of metro Kansas City who work in Kansas City, Missouri must still watch for Missouri's 1% KCMO earnings tax.",
    retirementAndDeductionNotes:
      "Kansas fully eliminated state taxation on Social Security benefits regardless of AGI and increased its standard deduction and personal exemptions. Pre-tax 401(k) and HSA deductions cut both federal and Kansas income tax.",
    relocationAndEconomyNotes:
      "Aviation manufacturing in Wichita, healthcare, telecom, and Johnson County corporate parks pair strong suburban quality of life with an 88 cost-of-living index.",
  },
  kentucky: {
    majorMetros: "Louisville, Lexington, Bowling Green, and Northern Kentucky (Cincinnati metro)",
    localAndPayrollNotes:
      "Kentucky cut its flat state income tax rate down to 3.5% for 2026. However, Kentucky has widespread local occupational license taxes withheld directly from paychecks—including 2.2% for Louisville/Jefferson County residents (1.45% non-residents) and 2.25% in Lexington.",
    retirementAndDeductionNotes:
      "Kentucky exempts Social Security benefits and up to $31,110 per person in qualified retirement/pension income. Traditional 401(k) deferrals reduce state taxable wages, though local occupational taxes often still apply to gross wages before 401(k).",
    relocationAndEconomyNotes:
      "Global air-cargo logistics (UPS Worldport), automotive manufacturing, healthcare, and bourbon/agribusiness deliver steady employment against a 93 cost-of-living index.",
  },
  louisiana: {
    majorMetros: "New Orleans, Baton Rouge, Shreveport, and Lafayette",
    localAndPayrollNotes:
      "Following its landmark tax overhaul, Louisiana replaced its 3-bracket progressive system with a single 3.0% flat individual income tax and tripled its standard deduction to $12,500 Single ($25,000 Married), with no local municipal wage taxes.",
    retirementAndDeductionNotes:
      "Social Security and federal/state public pensions are exempt, and residents 65+ receive an enhanced retirement income exemption. Pre-tax 401(k) and HSA contributions lower Louisiana's 3.0% flat tax base directly.",
    relocationAndEconomyNotes:
      "Petrochemicals, maritime shipping, healthcare, and tourism anchor Louisiana's economy at a 92 cost-of-living index, though higher sales taxes (state + parish often 9%–10%) and coastal insurance costs should be budgeted.",
  },
  maine: {
    majorMetros: "Portland, Lewiston, Bangor, and South Portland",
    localAndPayrollNotes:
      "Maine has no local city or county personal income tax, but introduced Maine Paid Family and Medical Leave payroll withholding (up to 0.5% employee share) alongside its 3-bracket income tax (5.8%, 6.75%, and 7.15%).",
    retirementAndDeductionNotes:
      "Maine conforms to the federal standard deduction, exempts Social Security, and provides a pension deduction (up to $45,000+ indexed for eligible non-military pensions). Traditional 401(k) deferrals save 6.75%–7.15% at the state margin.",
    relocationAndEconomyNotes:
      "Healthcare, marine/defense shipbuilding, biotech, and remote professionals in Greater Portland balance coastal lifestyle appeal against a 112 cost-of-living index.",
  },
  maryland: {
    majorMetros: "Baltimore, Bethesda, Rockville, Frederick, and Annapolis",
    localAndPayrollNotes:
      "Maryland has a two-tier paycheck tax: progressive state brackets (2.0%–5.75%) PLUS a mandatory county/Baltimore City local income tax ranging from 2.25% to 3.20% (e.g., 3.20% in Montgomery, Prince George's, Howard, and Baltimore City). Expect ~7.5%–8.5% combined state+local tax at $100k–$150k.",
    retirementAndDeductionNotes:
      "Maryland exempts Social Security and offers a generous pension exclusion for taxpayers aged 65+ (or disabled), though traditional IRAs do not qualify for the pension exclusion. Traditional 401(k) and HSA deductions shield BOTH state and county tax simultaneously.",
    relocationAndEconomyNotes:
      "Biotech (NIH/I-270 corridor), cybersecurity (NSA/Fort Meade), Johns Hopkins healthcare, and D.C. federal contracting drive one of the highest median household incomes in the country (116 cost-of-living index).",
  },
  massachusetts: {
    majorMetros: "Boston, Cambridge, Worcester, and Springfield",
    localAndPayrollNotes:
      "Massachusetts levies a flat 5.0% state income tax with zero municipal wage taxes, plus an additional 4% Fair Share surtax on annual income exceeding ~$1.08 million (indexed). W-2 workers also contribute ~0.46% toward Massachusetts Paid Family and Medical Leave (PFML).",
    retirementAndDeductionNotes:
      "Massachusetts exempts Social Security and Massachusetts public pensions while taxing 401(k)/IRA distributions at 5.0%. Pre-tax 401(k) and HSA contributions immediately reduce the 5.0% state wage base.",
    relocationAndEconomyNotes:
      "Life sciences, venture tech, higher education, and asset management in Greater Boston produce high W-2 salaries that help absorb a 145 cost-of-living index and steep metro rents.",
  },
  michigan: {
    majorMetros: "Detroit, Grand Rapids, Ann Arbor, and Lansing",
    localAndPayrollNotes:
      "Michigan charges a flat 4.25% state income tax, plus 24 Michigan cities collect local municipal income taxes—most notably Detroit (2.4% residents / 1.2% non-residents), Grand Rapids (1.5% / 0.75%), and Lansing (1.0% / 0.5%).",
    retirementAndDeductionNotes:
      "Michigan's phased rollback of the retirement tax fully restores exemptions for public pensions and expands deductions for private retirement income by 2026. Social Security is 100% exempt.",
    relocationAndEconomyNotes:
      "Automotive mobility/EV engineering, healthcare systems, and manufacturing across Metro Detroit and West Michigan combine competitive salaries with a very affordable 92 cost-of-living index.",
  },
  minnesota: {
    majorMetros: "Minneapolis–Saint Paul (Twin Cities), Rochester, and Duluth",
    localAndPayrollNotes:
      "Minnesota has no municipal wage taxes, though its four progressive state brackets start high at 5.35% and climb to 6.8%, 7.85%, and 9.85%, plus Minnesota Paid Leave payroll deductions launching in 2026 (~0.44% employee share).",
    retirementAndDeductionNotes:
      "Minnesota expanded its Social Security subtraction so most retirees under ~$105k married / ~$82k single pay $0 state tax on Social Security. For active earners, maxing pre-tax 401(k) and HSA accounts saves 6.8%–7.85% in state tax on top of federal savings.",
    relocationAndEconomyNotes:
      "Fortune 500 headquarters (UnitedHealth, Target, 3M, Medtronic, Best Buy) and Mayo Clinic in Rochester support high wages at a modest 95 cost-of-living index.",
  },
  mississippi: {
    majorMetros: "Jackson, Gulfport–Biloxi, Hattiesburg, and DeSoto County (Memphis metro)",
    localAndPayrollNotes:
      "Mississippi has zero local city or county wage taxes and completed its phased drop to a flat 4.0% rate in 2026—with the first $10,000 of taxable income taxed at 0%.",
    retirementAndDeductionNotes:
      "Mississippi is one of the most generous states for retirees: Social Security, 401(k) distributions, IRAs, and qualified pensions are all 100% exempt from state income tax upon reaching retirement age.",
    relocationAndEconomyNotes:
      "Healthcare, defense shipbuilding along the Gulf Coast, automotive plants, and logistics pair with an 86 cost-of-living index—one of the lowest housing-cost environments in the United States.",
  },
  missouri: {
    majorMetros: "St. Louis, Kansas City, Springfield, and Columbia",
    localAndPayrollNotes:
      "Missouri's top state income tax rate stepped down to 4.7% in 2026. Residents or workers inside the city limits of St. Louis and Kansas City also pay a flat 1.0% local earnings tax withheld from W-2 paychecks.",
    retirementAndDeductionNotes:
      "Missouri completely eliminated state income tax on Social Security benefits for all ages and income levels, and exempts a large portion of public pensions. Pre-tax 401(k) and HSA deferrals lower state taxable wages.",
    relocationAndEconomyNotes:
      "Biotech, healthcare, aerospace, finance, and logistics across St. Louis and Kansas City provide strong salary-to-housing ratios backed by an 89 cost-of-living index.",
  },
  montana: {
    majorMetros: "Billings, Missoula, Bozeman, and Great Falls",
    localAndPayrollNotes:
      "Montana simplified its individual income tax into just two brackets—4.7% and 5.9%—with zero local municipal income taxes and 0% statewide sales tax.",
    retirementAndDeductionNotes:
      "Montana ties directly to federal taxable income and grants lower preferential rates on net long-term capital gains. Traditional 401(k) and HSA deferrals cut state taxes cleanly at the 5.9% top margin for most mid-career workers.",
    relocationAndEconomyNotes:
      "Healthcare, outdoor tech in Bozeman, agriculture, and remote-work relocations have lifted Montana's housing costs to a 103 index, partially offset by zero sales tax.",
  },
  nebraska: {
    majorMetros: "Omaha, Lincoln, and Grand Island",
    localAndPayrollNotes:
      "Nebraska has zero local city or county income taxes and is mid-way through historic rate cuts: the top bracket falls to 4.55% in 2026 and drops again to 3.99% in 2027.",
    retirementAndDeductionNotes:
      "Nebraska completely phased out state taxation of Social Security benefits and military retirement pay. Pre-tax 401(k) and HSA contributions reduce Nebraska taxable income immediately.",
    relocationAndEconomyNotes:
      "Finance and insurance in Omaha (Berkshire Hathaway, Mutual of Omaha), logistics (Union Pacific), agribusiness, and tech startups pair solid pay with a 92 cost-of-living index.",
  },
  nevada: {
    majorMetros: "Las Vegas, Henderson, Reno, and Sparks",
    localAndPayrollNotes:
      "Nevada has 0% state and 0% local personal income tax, funded primarily by hospitality, gaming, and sales taxes. Employees pay only Federal IRS withholding and FICA payroll taxes.",
    retirementAndDeductionNotes:
      "Zero state tax applies to wages, bonuses, stock options, capital gains, pensions, and 401(k) withdrawals. Workers moving from neighboring California often recover 6%–10% of gross income immediately in net take-home pay.",
    relocationAndEconomyNotes:
      "Hospitality, logistics, EV/battery manufacturing near Reno-Tahoe, healthcare, and growing tech offices thrive alongside a 102 cost-of-living index and moderate residential property taxes.",
  },
  "new-hampshire": {
    majorMetros: "Manchester, Nashua, Concord, and Portsmouth",
    localAndPayrollNotes:
      "With the complete repeal of its Interest & Dividends Tax, New Hampshire now has 0% state personal income tax on all wages and investment income AND 0% state sales tax—plus zero local wage taxes.",
    retirementAndDeductionNotes:
      "New Hampshire residents working locally keep 100% of post-federal wages and retirement withdrawals; note, however, that NH residents who physically commute into Massachusetts still owe MA 5% non-resident tax on days worked in Massachusetts.",
    relocationAndEconomyNotes:
      "Defense electronics, healthcare, software, and Boston-corridor professionals enjoy the rare 0% income + 0% sales tax combination, balanced against higher local property taxes and a 112 cost-of-living index.",
  },
  "new-jersey": {
    majorMetros: "Newark, Jersey City, Hoboken, Princeton, and Edison",
    localAndPayrollNotes:
      "New Jersey uses 7 progressive state brackets (1.4% to 10.75%, with 6.37% above $75k single) plus mandatory employee withholdings for NJ Unemployment, Temporary Disability (TDI), and Family Leave Insurance (FLI). Newark levies a 1% payroll tax on employers, not employees. NJ and PA have full wage tax reciprocity.",
    retirementAndDeductionNotes:
      "Like California, New Jersey does NOT conform to federal HSA tax-free rules—HSA contributions are taxed by NJ. Traditional 401(k) deferrals ARE tax-deductible in NJ (note: 403(b) and IRA rules differ slightly), and retirees with income under $100k–$150k qualify for generous pension exclusions.",
    relocationAndEconomyNotes:
      "Pharmaceuticals, Wall Street commuters in Hudson/Bergen counties, logistics, and telecom generate top-five US household incomes alongside a 115 cost-of-living index and high municipal property taxes.",
  },
  "new-mexico": {
    majorMetros: "Albuquerque, Santa Fe, Las Cruces, and Los Alamos",
    localAndPayrollNotes:
      "New Mexico has no local municipal personal wage tax and restructured its progressive income tax brackets (1.5%–5.9%) so lower and middle wages enjoy smaller withholdings.",
    retirementAndDeductionNotes:
      "New Mexico exempts Social Security benefits for Single filers up to $100,000 AGI ($150,000 Married Joint) and grants a substantial military retirement exemption. Pre-tax 401(k) and HSA deferrals directly lower NM taxable wages.",
    relocationAndEconomyNotes:
      "National laboratories (Sandia, Los Alamos), aerospace, film production, and healthcare offer specialized high-paying roles at an affordable 94 cost-of-living index.",
  },
  "new-york": {
    majorMetros: "New York City, Buffalo, Rochester, Albany, and Syracuse",
    localAndPayrollNotes:
      "New York State's progressive brackets (4.0%–10.9%) are only half the story for downstate workers: New York City residents pay an ADDITIONAL 3.078%–3.876% NYC municipal income tax, and Yonkers residents pay a surcharge equal to 16.75% of their state tax. All NY W-2 employees also pay NY Paid Family Leave (PFL) and Disability (DBL).",
    retirementAndDeductionNotes:
      "New York exempts Social Security, NY/federal public pensions, and the first $20,000/year of private pensions/401(k)/IRA distributions for taxpayers aged 59½+. For NYC professionals, pre-tax 401(k) and HSA contributions save BOTH NY State and NYC tax (~9%–10.5% combined state+city shield!).",
    relocationAndEconomyNotes:
      "Global finance, media, tech, law, and healthcare in NYC deliver unmatched nominal salaries against a 126 statewide cost-of-living index (significantly higher inside Manhattan/Brooklyn, much lower in Upstate cities like Buffalo and Rochester).",
  },
  "north-carolina": {
    majorMetros: "Charlotte, Raleigh–Durham (Research Triangle), Greensboro, and Asheville",
    localAndPayrollNotes:
      "North Carolina lowered its flat individual income tax again to 3.99% in 2026 (down from 4.25% in 2025) with zero local city or county wage taxes statewide.",
    retirementAndDeductionNotes:
      "North Carolina provides a generous standard deduction ($12,750 Single / $25,500 Married Joint) and fully exempts Social Security and Bailey-vested government pensions. Pre-tax 401(k) and HSA deferrals cut NC state tax at the flat 3.99% rate.",
    relocationAndEconomyNotes:
      "Banking headquarters in Charlotte and biotech/software employers in Raleigh-Durham drive rapid job growth with a 97 cost-of-living index and reasonable property taxes.",
  },
  "north-dakota": {
    majorMetros: "Fargo, Bismarck, Grand Forks, and Minot",
    localAndPayrollNotes:
      "North Dakota features zero local wage taxes and one of the lightest income tax structures in America: 0% on the first ~$47,150 Single (~$78,800 Married), then just 1.95% up to ~$236k and 2.5% above.",
    retirementAndDeductionNotes:
      "North Dakota fully exempts Social Security and military retirement pay, and uses Federal Taxable Income as its starting point so the full federal standard deduction and 401(k)/HSA contributions apply automatically.",
    relocationAndEconomyNotes:
      "Energy, precision agriculture, healthcare, and growing software offices in Fargo provide high net-pay retention with a 94 cost-of-living index.",
  },
  ohio: {
    majorMetros: "Columbus, Cleveland, Cincinnati, Toledo, and Akron",
    localAndPayrollNotes:
      "Ohio charges 0% state tax on the first $26,050 and a low 2.75% flat state rate above that—making state withholding very small. However, nearly every Ohio city collects a municipal earned income tax (often 2.0%–2.5%, e.g., 2.5% in Columbus and Cleveland, 1.8% in Cincinnati) administered via RITA or CCA.",
    retirementAndDeductionNotes:
      "Ohio exempts Social Security and military retirement pay and provides a small retirement income credit. Pre-tax 401(k) contributions reduce Ohio state income tax, though note that most Ohio municipal income taxes still apply to gross wages including 401(k) deferrals.",
    relocationAndEconomyNotes:
      "Major semiconductor investments (Intel/Silicon Heartland), healthcare (Cleveland Clinic), insurance, and consumer goods headquarters pair with a budget-friendly 91 cost-of-living index.",
  },
  oklahoma: {
    majorMetros: "Oklahoma City, Tulsa, Norman, and Edmond",
    localAndPayrollNotes:
      "Oklahoma has no local city or county income tax. Its progressive brackets top out quickly at 4.75% (starting above $7,200 Single / $12,200 Married), making it act much like a flat tax for full-time salaries.",
    retirementAndDeductionNotes:
      "Social Security and military retirement are exempt, and residents can exclude up to $10,000 of other retirement income. Pre-tax 401(k) and HSA deferrals directly reduce the 4.75% bracket.",
    relocationAndEconomyNotes:
      "Energy, aerospace maintenance (Tinker AFB), healthcare, and remote-worker incentives in Tulsa combine with an 86 cost-of-living index for high discretionary cash flow.",
  },
  oregon: {
    majorMetros: "Portland, Eugene, Salem, and Bend",
    localAndPayrollNotes:
      "Oregon has 0% sales tax, but levies one of the heaviest wage burdens at $100k because the 8.75% state bracket kicks in around $10,750 Single. Workers also pay ~0.6% for Paid Leave Oregon, 0.1% Statewide Transit Tax, and—in Greater Portland—Metro Supportive Housing Services (1% over $125k single) and Multnomah County Preschool for All (1.5%–3.0% over $125k).",
    retirementAndDeductionNotes:
      "Oregon allows a partial federal income tax subtraction (capped around ~$8,250) and exempts Social Security benefits. Because Oregon's marginal rate jumps to 8.75%–9.9% rapidly, maxing traditional 401(k) and HSA contributions provides enormous immediate tax savings.",
    relocationAndEconomyNotes:
      "Semiconductors (Intel Hillsboro), athletic apparel (Nike, Columbia), healthcare, and clean tech sustain strong wages against a 114 cost-of-living index and 0% retail sales tax.",
  },
  pennsylvania: {
    majorMetros: "Philadelphia, Pittsburgh, Allentown, and Harrisburg",
    localAndPayrollNotes:
      "Pennsylvania charges a simple 3.07% flat state tax—plus local Earned Income Tax (EIT) in nearly every municipality: ~1.0% in most suburbs, 3.0% in Pittsburgh, and ~3.75% for Philadelphia residents (~3.44% non-residents). Employees also pay a small 0.07% PA Unemployment Compensation withholding.",
    retirementAndDeductionNotes:
      "CRITICAL PA RULE: Pennsylvania is the ONLY state that does NOT allow an upfront state tax deduction for employee 401(k) contributions—you pay 3.07% PA tax on 401(k) deferrals today, and in exchange, ALL qualified 401(k), IRA, pension, and Social Security withdrawals in retirement are 100% exempt from PA state tax!",
    relocationAndEconomyNotes:
      "Healthcare, robotics/AI in Pittsburgh, pharmaceuticals, finance, and logistics across the Northeast corridor combine with a moderate 96 cost-of-living index.",
  },
  "rhode-island": {
    majorMetros: "Providence, Warwick, Cranston, and Newport",
    localAndPayrollNotes:
      "Rhode Island has zero local municipal wage taxes, using three state brackets (3.75%, 4.75%, and 5.99%). Every W-2 worker also contributes ~1.2%–1.3% (up to the annual taxable wage base of ~$89k+) to Rhode Island Temporary Disability & Caregiver Insurance (TDI/TCI).",
    retirementAndDeductionNotes:
      "Rhode Island exempts up to $20,000 of qualified pension/annuity income for eligible seniors and excludes Social Security below state AGI thresholds. Pre-tax 401(k) and HSA contributions lower RI taxable income.",
    relocationAndEconomyNotes:
      "Healthcare, defense marine engineering, higher education, and Boston commuter rail access anchor Rhode Island's economy at a 111 cost-of-living index.",
  },
  "south-carolina": {
    majorMetros: "Charleston, Greenville, Columbia, and Myrtle Beach",
    localAndPayrollNotes:
      "South Carolina imposes no local city or county personal income tax. Following scheduled rate reductions, the top marginal bracket sits at 6.2% (phasing down toward 6.0%) with a 0% bottom bracket and federal standard deduction conformity.",
    retirementAndDeductionNotes:
      "South Carolina exempts Social Security and military retirement pay and provides a $10,000 retirement income deduction (rising to a $15,000 overall deduction at age 65+). Pre-tax 401(k) and HSA contributions reduce SC state tax directly.",
    relocationAndEconomyNotes:
      "Aerospace (Boeing), automotive (BMW, Volvo), port logistics, and fast-growing coastal and Upstate metros offer strong job growth with a 95 cost-of-living index and very low owner-occupied residential property taxes.",
  },
  "south-dakota": {
    majorMetros: "Sioux Falls, Rapid City, and Aberdeen",
    localAndPayrollNotes:
      "South Dakota charges 0% state personal income tax and 0% local wage tax. Paychecks include only Federal IRS withholding and standard FICA taxes.",
    retirementAndDeductionNotes:
      "With zero state tax on wages, investment income, or retirement distributions, South Dakota residents can prioritize Roth contributions or aggressive taxable brokerage investing with zero state tax drag.",
    relocationAndEconomyNotes:
      "Banking/fintech operations, regional healthcare systems, agriculture, and tourism in Sioux Falls and Rapid City pair with a 93 cost-of-living index.",
  },
  tennessee: {
    majorMetros: "Nashville, Memphis, Knoxville, and Chattanooga",
    localAndPayrollNotes:
      "Tennessee levies 0% state and 0% local personal income tax on wages, bonuses, interest, and dividends (the Hall Income Tax was fully repealed). Note that Tennessee relies on a higher combined state + local sales tax (~9.55% average).",
    retirementAndDeductionNotes:
      "All 401(k), IRA, Social Security, and pension distributions are completely state-tax-free, making Nashville and East Tennessee top destinations for both high-earning professionals and retirees.",
    relocationAndEconomyNotes:
      "Healthcare management, music/media, automotive/EV manufacturing, and logistics (FedEx) power strong wage growth against a 91 cost-of-living index.",
  },
  texas: {
    majorMetros: "Dallas–Fort Worth, Houston, Austin, and San Antonio",
    localAndPayrollNotes:
      "Texas prohibits personal income taxes by constitutional amendment—meaning 0% state and 0% municipal wage withholding across Austin, DFW, Houston, and San Antonio. Paychecks show only Federal IRS withholding and FICA.",
    retirementAndDeductionNotes:
      "Because W-2 wages, equity/RSUs, capital gains, and retirement withdrawals carry 0% Texas tax, many Texas earners mix Roth 401(k) contributions during mid-bracket years with traditional 401(k) deferrals once they cross the 24%–32% federal brackets.",
    relocationAndEconomyNotes:
      "Technology, energy, aerospace, finance, and healthcare make Texas a national job engine with a 93 cost-of-living index—though homeowners should budget for higher local property tax rates (~1.6%–2.2%, mitigated by the $100,000+ school homestead exemption).",
  },
  utah: {
    majorMetros: "Salt Lake City, Provo–Orem (Silicon Slopes), and Ogden",
    localAndPayrollNotes:
      "Utah enforces a flat 4.55% state income tax with zero local municipal or county wage taxes statewide.",
    retirementAndDeductionNotes:
      "Rather than a direct standard deduction, Utah computes tax at 4.55% of Federal AGI and grants a nonrefundable Taxpayer Tax Credit equal to 6% of the federal standard deduction (which gradually phases out at higher incomes). Pre-tax 401(k) and HSA deferrals directly lower Federal AGI and Utah tax.",
    relocationAndEconomyNotes:
      "Software/SaaS along Silicon Slopes, aerospace, finance, and healthcare support young, fast-growing metros with a 102 cost-of-living index.",
  },
  vermont: {
    majorMetros: "Burlington, South Burlington, Rutland, and Montpelier",
    localAndPayrollNotes:
      "Vermont has no local city or county income tax, using four progressive state brackets (3.35%, 6.6%, 7.6%, and 8.75%). Most earners also see a small Vermont Child Care Contribution payroll deduction (up to 0.11% employee share).",
    retirementAndDeductionNotes:
      "Vermont grants full Social Security exemptions below $50k Single / $65k Married AGI (partial above) and conforms well to federal pre-tax 401(k) and HSA deductions, shielding income at the 6.6%–7.6% margin.",
    relocationAndEconomyNotes:
      "Healthcare, specialty manufacturing, higher education, and remote professionals in Chittenden County balance a 114 cost-of-living index with strong community services.",
  },
  virginia: {
    majorMetros: "Northern Virginia (Arlington/Tysons), Richmond, and Virginia Beach",
    localAndPayrollNotes:
      "Virginia has zero local municipal wage taxes, though its top 5.75% state bracket kicks in at just $17,000 of taxable income—effectively behaving like a 5.75% flat tax above the standard deduction ($8,500 Single / $17,000 Married). VA has full reciprocity with D.C. and Maryland.",
    retirementAndDeductionNotes:
      "Virginia fully exempts Social Security benefits, provides an age-65+ deduction (up to $12,000 income-tested), and expanded its military retirement subtraction up to $40,000/year. Pre-tax 401(k) and HSA deferrals cut Virginia tax at the full 5.75% rate.",
    relocationAndEconomyNotes:
      "Defense contracting, cloud data centers (Loudoun County), federal consulting, and finance in Richmond drive high household earnings against a 102 statewide cost-of-living index.",
  },
  washington: {
    majorMetros: "Seattle, Bellevue, Tacoma, Spokane, and Vancouver (WA)",
    localAndPayrollNotes:
      "Washington levies 0% state income tax on W-2 salaries, bonuses, and tech RSUs, with zero municipal wage taxes. However, W-2 workers DO pay two mandatory state payroll withholdings: WA Cares Long-Term Care (0.58% uncapped) and WA Paid Family & Medical Leave (~0.52% up to the Social Security cap), totaling ~1.1%.",
    retirementAndDeductionNotes:
      "Washington imposes a 7% excise tax ONLY on net long-term capital gains exceeding $270,000/year (real estate and retirement accounts like 401(k)/IRAs are completely exempt). Note: Washington residents working physically in Portland, Oregon still owe Oregon non-resident income tax on Oregon workdays.",
    relocationAndEconomyNotes:
      "Cloud computing, AI, aerospace, and biotech across Seattle-Bellevue produce some of the highest net W-2 paychecks in America—a $200k tech worker often keeps $12,000+ more per year than in California despite a 115 cost-of-living index.",
  },
  "west-virginia": {
    majorMetros: "Charleston, Huntington, Morgantown, and Martinsburg",
    localAndPayrollNotes:
      "West Virginia has no municipal wage income taxes (a few cities charge small $2–$5/week city service fees) and reduced its progressive rates substantially across all five brackets (2.22% to 4.82%).",
    retirementAndDeductionNotes:
      "West Virginia completed the full phase-out of state income tax on Social Security benefits by 2026 and exempts military retirement pay. Pre-tax 401(k) and HSA contributions reduce WV taxable wages directly.",
    relocationAndEconomyNotes:
      "Healthcare, energy, federal back-office centers, and remote-worker relocation programs (Ascend WV) pair with the lowest cost-of-living index in the US (85).",
  },
  wisconsin: {
    majorMetros: "Milwaukee, Madison, Green Bay, and Kenosha",
    localAndPayrollNotes:
      "Wisconsin charges zero local municipal wage taxes and uses four progressive brackets (3.5%, 4.4%, 5.3%, and 7.65%), with the broad 5.3% bracket covering most middle- and upper-middle-class paychecks up to ~$315k Single.",
    retirementAndDeductionNotes:
      "Wisconsin fully exempts Social Security and military pensions while taxing 401(k) and IRA withdrawals. Pre-tax 401(k) and HSA contributions lower Wisconsin tax at the 5.3%–7.65% margin.",
    relocationAndEconomyNotes:
      "Healthcare tech (Epic Systems in Madison), precision manufacturing, biotech, and finance in Milwaukee offer strong career stability against a modest 96 cost-of-living index.",
  },
  wyoming: {
    majorMetros: "Cheyenne, Casper, Laramie, and Jackson",
    localAndPayrollNotes:
      "Wyoming levies 0% state personal income tax, 0% corporate income tax, and 0% local wage tax. W-2 workers pay only Federal IRS withholding and FICA payroll taxes.",
    retirementAndDeductionNotes:
      "Zero state taxation on salaries, capital gains, pensions, and 401(k)/IRA distributions makes Wyoming one of the most tax-advantaged states in the US for both working professionals and retirees.",
    relocationAndEconomyNotes:
      "Energy, mining, agriculture, tourism, and remote tech professionals appreciate low property taxes and a 94 statewide cost-of-living index (outside resort areas like Jackson Hole).",
  },
};
