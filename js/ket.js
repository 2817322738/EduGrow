function openKet(){
  const d=document.createElement('dialog');
  d.className='guide27 ketdesk';
  d.setAttribute('aria-label','KET 评分速查');
  const {results,scale}=familyPack.refs;
  d.innerHTML=`<header><strong>KET 评分速查</strong><button class="btn-outline">关闭</button></header>
    <h3>正式总分 · A2 Key</h3>
    <p>看成绩单的 Overall Score。四项量表分等权计算，练习卷原始分不能直接相加。</p>
    <input type="number" min="82" max="150" step="1" inputmode="numeric" aria-label="成绩单上的总分" placeholder="输入正式总分，如 133">
    <output aria-live="polite"></output>
    <table aria-label="总分与等级"><thead><tr><th>总分</th><th>成绩</th><th>对应级别</th></tr></thead><tbody>
    <tr><td>140–150</td><td>Grade A</td><td>B1</td></tr>
    <tr><td>133–139</td><td>Grade B</td><td>A2</td></tr>
    <tr><td>120–132</td><td>Grade C</td><td>A2</td></tr>
    <tr><td>100–119</td><td>Level A1</td><td>A1</td></tr>
    <tr><td>82–99</td><td>无等级</td><td>无证书</td></tr></tbody></table>
    <h3>练习卷 · 单项参考</h3>
    <p>表头是量表分，格内是原始得分。比如阅读 20/30 约对应阅读单项 120。实际换算随试卷而变。</p>
    <table aria-label="原图单项参考"><thead><tr><th>项目 / 满分</th><th>140</th><th>133*</th><th>120</th><th>100</th></tr></thead>
    <tbody><tr><th>阅读 / 30</th><td>28</td><td>25</td><td>20</td><td>13</td></tr>
    <tr><th>写作 / 30</th><td>26</td><td>23</td><td>18</td><td>12</td></tr>
    <tr><th>听力 / 25</th><td>23</td><td>21</td><td>17</td><td>11</td></tr>
    <tr><th>口语 / 45</th><td>41</td><td>36</td><td>27</td><td>18</td></tr></tbody></table>
    <p>* 133 是正式总分的 Grade B 起点。原图给出的 25、23、21、36 仅作示意，剑桥练习换算表未单列这一组。</p>
    <details><summary>展开评分原图</summary><img alt="KET评分标准原图，133列为原图示例" src="ket-source.png"></details>
    <div class="row27"><a href="${results[2]}" target="_blank" rel="noopener noreferrer">剑桥成绩说明 ↗</a><a href="${scale[2]}" target="_blank" rel="noopener noreferrer">练习卷换算指南 ↗</a></div>`;
  const input=d.querySelector('input'),out=d.querySelector('output');
  input.oninput=()=>{
    const v=input.valueAsNumber;
    const i=!Number.isInteger(v)||v<82||v>150?-1:v>=140?0:v>=133?1:v>=120?2:v>=100?3:4;
    d.querySelectorAll('table:first-of-type tbody tr').forEach((r,k)=>r.classList.toggle('ket-active',i===k));
    out.textContent=i<0?input.value||input.validity.badInput?'请填写 82 至 150 的整数总分。':'':v+' 分 · '+['Grade A · B1','Grade B · A2','Grade C · A2','Level A1 · 未达到 A2','无等级，不颁发证书'][i];
  };
  d.querySelector('button').onclick=()=>d.close();
  document.body.appendChild(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  d.showModal();
}
