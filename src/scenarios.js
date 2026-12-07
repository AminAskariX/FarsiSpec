// Explicit, test-only Playwright scenario runner. No network or browser launch here.
const allowed=new Set(['focus','tab','fill','press','click','expectVisible','expectValue','expectFocus','expectText','expectDirection']);
export async function inspectScenario(page,scenario){
 if(!scenario||typeof scenario.id!=='string'||!scenario.id||!Array.isArray(scenario.steps)||!scenario.steps.length||scenario.steps.length>100)throw Error('Invalid scenario');
 for(const s of scenario.steps){
  if(!s||!allowed.has(s.action)||typeof s.selector!=='string'||!s.selector)throw Error('Invalid scenario step');
  if(['fill','press','expectValue','expectText','expectDirection'].includes(s.action)&&typeof s.value!=='string')throw Error('Scenario step requires string value');
  if(s.action==='expectDirection'&&!['rtl','ltr'].includes(s.value))throw Error('Invalid expected direction');
 }
 const issues=[],executed=[];
 for(const [i,s] of scenario.steps.entries()){
  const path=scenario.id+'/'+(i+1), add=(rule,message,expected,actual)=>issues.push({rule,severity:'error',path,branch:s.selector,message,expected,actual});
  try{
   const loc=page.locator(s.selector);
   if(s.action==='tab'){
    await page.keyboard.press(s.reverse?'Shift+Tab':'Tab');
    const actual=await loc.evaluate(el=>el===el.ownerDocument.activeElement,undefined,{timeout:3000});
    if(!actual)add('scenario.focus','Tab focus differs from expected selector.',true,actual);
   }else if(s.action==='focus')await loc.focus({timeout:3000});
   else if(s.action==='click')await loc.click({timeout:3000});
   else if(s.action==='expectVisible')await loc.waitFor({state:'visible',timeout:3000});
   else if(s.action==='fill')await loc.fill(s.value,{timeout:3000});
   else if(s.action==='press')await loc.press(s.value,{timeout:3000});
   else{
    const actual= s.action==='expectValue'?await loc.inputValue({timeout:3000}):s.action==='expectFocus'?await loc.evaluate(el=>el===el.ownerDocument.activeElement,undefined,{timeout:3000}):s.action==='expectText'?await loc.textContent({timeout:3000}):await loc.evaluate(el=>getComputedStyle(el).direction,undefined,{timeout:3000});
    const expected=s.action==='expectFocus'?true:s.value;
    if(actual!==expected)add('scenario.assertion','Application state differs from expected value.',expected,actual);
   }
   executed.push(path);
  }catch(e){add('scenario.execution','Scenario step could not execute.',s.action,String(e.message??e));break;}
 }
 return {issues,executed,planned:scenario.steps.length};
}
