// The Pages environment admits main. Only artifacts from this run are eligible.
module.exports = async function publish({github, context, core}) {
  const {owner, repo} = context.repo;
  const revisions = JSON.parse(process.env.REVISIONS);
  const artifacts = await github.paginate(github.rest.actions.listWorkflowRunArtifacts,
    {owner, repo, run_id: context.runId, per_page: 100});
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const fatal = new Set(["deployment_failed","deployment_perms_error","deployment_content_failed",
    "deployment_cancelled","deployment_lost"]);
  for (const sha of revisions) {
    const artifact = artifacts.find(item => item.name === "pages-" + sha && !item.expired);
    if (!artifact) throw Error("Doğrulanmış site paketi bulunamadı: "+sha);
    const {data} = await github.request("POST /repos/{owner}/{repo}/pages/deployments", {
      owner, repo, artifact_id: artifact.id, pages_build_version: sha, oidc_token: await core.getIDToken()
    });
    const id = data.id || data.status_url?.split("/").pop() || sha;
    const deadline = Date.now() + 600000;
    for (;;) {
      if (Date.now() >= deadline) throw Error("Pages yayın durumu zaman aşımına uğradı: "+sha);
      await delay(5000);
      const result = await github.request("GET /repos/{owner}/{repo}/pages/deployments/{pages_deployment_id}",
        {owner,repo,pages_deployment_id:id});
      const status = result.data.status;
      if (fatal.has(status)) throw Error(sha+" · "+status);
      if (status === "succeed") break;
    }
    core.info("Yayımlandı "+sha+" · "+id);
    core.setOutput("page_url", data.page_url);
    await core.summary.addRaw("✓ <code>"+sha.slice(0,10)+"</code> · Pages "+id+"<br>").write();
  }
};
