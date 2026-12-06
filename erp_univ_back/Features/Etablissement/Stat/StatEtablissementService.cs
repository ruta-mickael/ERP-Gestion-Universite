using erp_univ_back.Shared.Data;
using Microsoft.EntityFrameworkCore;

namespace erp_univ_back.Features.Etablissement.Stat;

public interface IStatEtablissement
{
    Task<StatEtablissementResponse> ExecuteAsync(CancellationToken ct = default);
}
public class StatEtablissementService(ErpUnivDbContext _db):IStatEtablissement
{
    public async Task<StatEtablissementResponse> ExecuteAsync(CancellationToken ct)
    {
        var statsEtab = await _db.Etablissements
            .GroupBy(_ => 1)
            .Select(g => new
            {
                Total = g.Count(),
                Actifs = g.Count(e => e.Statut == StatusEtablissement.Actif),
                InactifsOuSuspendus = g.Count(e => e.Statut != StatusEtablissement.Actif)
            })
            .FirstOrDefaultAsync(ct);

        var totalEtudiants = await _db.Etudiants
            .IgnoreQueryFilters()
            .CountAsync(ct);

        return new StatEtablissementResponse(
            statsEtab?.Total ?? 0,
            statsEtab?.Actifs ?? 0,
            totalEtudiants,
            statsEtab?.InactifsOuSuspendus ?? 0
        );
    }
}