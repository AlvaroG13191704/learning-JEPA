<script lang="ts">
  import Chapter from '../lib/Chapter.svelte';
  import SjepaDemo from '../demos/SjepaDemo.svelte';
</script>

<Chapter id="p11" year="9 nov 2026" meta={['Giakoumoglou, Giakoumoglou, Stathaki (Imperial College London, CERTH)', 'fases 1–2']} title="S-JEPA: cuando el futuro no es uno solo">
  {#snippet oneliner()}I-JEPA da <b>una</b> predicción para cada zona tapada. S-JEPA añade una variable aleatoria z y puede dar <b>varias</b>, con su incertidumbre.{/snippet}
  {#snippet story()}
    <p>Tapas una parte de una foto. Detrás puede haber un perro o un gato. Las dos respuestas son razonables. Un predictor que solo puede dar una respuesta, y que se entrena con distancia L2, aprende a dar el promedio. Y el promedio de "perro" y "gato" no es ninguna de las dos cosas.</p>
    <p>LeCun ya lo había previsto en 2022. Su diagrama de JEPA tiene una variable latente z para "lo que el contexto no permite saber" (capítulo 1). Pero I-JEPA usó un token fijo en lugar de z. El predictor recibía siempre la misma pista.</p>
    <p>S-JEPA vuelve a la idea original. Durante el entrenamiento, una red pequeña mira el contexto <b>y</b> el objetivo, y propone un z (el posterior). Otra red mira solo el contexto y aprende qué z son probables (el prior). En la prueba solo existe el contexto, así que sacas varios z del prior. Cada z produce una predicción distinta. No hay decodificador ni reconstrucción de píxeles.</p>
  {/snippet}
  {#snippet demo()}<SjepaDemo />{/snippet}
  {#snippet keys()}
    <li><span>La pérdida es la de I-JEPA más un término KL. El KL obliga al posterior a parecerse al prior. Así z no puede "copiar" la respuesta, que es el criterio 4 de LeCun.</span></li>
    <li><span>Si quitas el KL (β = 0) y haces z determinista, recuperas la forma de la pérdida de I-JEPA. Los autores aclaran que solo coincide la forma, no los parámetros.</span></li>
    <li><span>En ImageNet (600 épocas), el probe lineal sube de 72,9 a 73,5 con ViT-B/16, y de 77,5 a 78,3 con ViT-L/16. LeJEPA da 77,1 con ViT-L/16, pero con otro calendario (100 épocas).</span></li>
    <li><span>Gana más en tareas de estructura: contar objetos en CLEVR pasa de 85,6 a 89,4. Pero I-JEPA sigue siendo mejor en iNat2018 (48,4 frente a 44,3).</span></li>
    <li><span>Con 50 muestras de z por imagen obtienen un mapa de incertidumbre por parche. El de I-JEPA es siempre cero.</span></li>
  {/snippet}
  {#snippet math()}
    <div class="eq">L = E<sub>q</sub>[ ‖sg(s<sub>y</sub>) − g(s<sub>x</sub>, z)‖² ] + β · KL( q(z | s<sub>x</sub>, s<sub>y</sub>) ‖ p(z | s<sub>x</sub>) )</div>
    <p>q es el posterior y p el prior. Los dos son gaussianas diagonales sobre 128 dimensiones. sg es stop-gradient, como en I-JEPA. z se proyecta y entra al predictor como un token extra. Usan β = 0,01, que sube desde 0 durante el primer 30 % del entrenamiento.</p>
  {/snippet}
  {#snippet deep()}
    <p>Límites que el propio paper reconoce. Los resultados principales son de una sola corrida. Hay un solo z por imagen, no uno por zona tapada. Las predicciones salen poco dispersas al principio y necesitan recalibrarse. La correlación entre su incertidumbre y su error dentro de una imagen es débil (ρ = 0,16). Para ver las completaciones como imágenes entrenan aparte un decodificador de difusión (el protocolo RCDM); ese decodificador no forma parte de S-JEPA.</p>
    <p>Para tu fase 1–2 es un experimento barato. Toma tu mini I-JEPA, cambia el token de máscara por un z muestreado y añade el KL. Mide si el probe lineal mejora y mira el mapa de varianza en CIFAR-10.</p>
    <p class="src">Paper: <a href="https://arxiv.org/abs/2611.09302">A Stochastic Latent Variable Generalization of Joint-Embedding Predictive Architectures (arXiv 2611.09302)</a> · no enlaza código.</p>
  {/snippet}
  {#snippet bridge()}Hasta aquí, aprender buenas representaciones. Los dos capítulos siguientes usan esas representaciones para <b>actuar</b>, y muestran qué se rompe.{/snippet}
</Chapter>
