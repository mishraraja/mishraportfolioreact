const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
async function fits(page,locator){const box=await locator.boundingBox(),nav=await page.locator('header.nav').boundingBox();expect(box.x).toBeGreaterThanOrEqual(-1);expect(box.x+box.width).toBeLessThanOrEqual(page.viewportSize().width+1);expect(box.y).toBeGreaterThanOrEqual(await locator.getAttribute('role')==='dialog'?0:nav.y+nav.height-1);expect(box.y+box.height).toBeLessThanOrEqual(page.viewportSize().height+1);}
test('interview path reads in order, saves understanding and keeps navigation visible',async({page},info)=>{
 await page.goto('/java');
 await page.getByRole('link',{name:'231 interview questions',exact:false}).click();
 await expect(page.getByRole('heading',{name:'Understand it. Then explain it.'})).toBeVisible();
 const reader=page.locator('.interview-reader');
 await reader.getByRole('button',{name:'Next',exact:false}).click();
 await expect(reader.getByRole('heading',{name:'Why is Java platform independent?',exact:true})).toBeVisible();
 await fits(page,reader);await fits(page,reader.locator('footer'));
 await reader.getByRole('tab',{name:'Interview answer',exact:true}).click();
 await expect(reader.getByRole('tabpanel')).toContainText('platform-neutral bytecode');
 await reader.getByRole('button',{name:'Mark understood',exact:true}).click();
 await page.reload();
 await expect(reader.getByRole('button',{name:'✓ Understood',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('searchbox',{name:'Search interview questions',exact:true}).fill('volatile');
 await expect(page.getByRole('status').filter({hasText:'matching'})).not.toContainText('0 questions');
 await reader.getByRole('tab',{name:'Interview answer',exact:true}).click();
 const report=await new AxeBuilder({page}).include('.interview-bank').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(report.violations).toEqual([]);
 await page.screenshot({path:info.outputPath('interview-reader.png')});
 await page.goto('/learning');
 await expect(page.locator('.learning-track').filter({hasText:'Interview questions understood'})).toContainText('1 / 231');
});
test('search is available on every kind of page and opens the exact question',async({page},info)=>{
 for(const path of ['/','/java/core-java','/java/interview','/java/simulator','/java/guide','/dsa/two-sum','/learning','/engineering']){
  await page.goto(path+'?skipIntro=1');
  await page.getByRole('button',{name:'Search this site',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Command palette',exact:true});
  await dialog.getByRole('textbox',{name:'Search pages, topics and questions'}).fill('idempotent');
  await expect(dialog.getByRole('button',{name:/How to make payment API idempotent/})).toBeVisible({timeout:15000});
  await fits(page,dialog);await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Search this site',exact:true})).toBeFocused();
 }
 await page.goto('/java/interview');
 await page.getByRole('searchbox',{name:'Search interview questions',exact:true}).fill('volatile');
 await page.getByRole('combobox',{name:'Chapter',exact:true}).selectOption('runtime');
 await page.keyboard.press('Control+k');
 const dialog=page.getByRole('dialog',{name:'Command palette',exact:true});
 await dialog.getByRole('textbox',{name:'Search pages, topics and questions'}).fill('prototype singleton');
 await dialog.getByRole('button',{name:/What if prototype is injected into singleton/}).click();
 await expect(page).toHaveURL(/\/java\/interview#interview-q124$/);
 await expect(page.locator('.interview-reader h2')).toHaveText('What if prototype is injected into singleton?');
 await fits(page,page.locator('.interview-reader'));
 await page.getByRole('button',{name:'Search this site',exact:true}).click();
 await dialog.getByRole('textbox',{name:'Search pages, topics and questions'}).fill('hashmap');
 await dialog.getByRole('button',{name:'This page',exact:true}).click();
 await expect(dialog.getByRole('button',{name:/How does HashMap work internally/})).toBeVisible();
 const report=await new AxeBuilder({page}).include('.cmdk').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(report.violations).toEqual([]);
 await page.screenshot({path:info.outputPath('content-search.png')});
 await dialog.getByRole('button',{name:'DSA',exact:true}).click();
 const input=dialog.getByRole('textbox',{name:'Search pages, topics and questions'});
 await input.fill('Two Sum');
 await expect(dialog.getByRole('button',{name:'Two Sum DSA Arcade',exact:true})).toBeVisible();
 await input.press('Enter');
 await expect(page).toHaveURL(/\/dsa\/two-sum$/);
});
