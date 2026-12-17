using Microsoft.EntityFrameworkCore;
using Metropolitan.Api.Models;
namespace Metropolitan.Api.Data;
public class SchoolDb(DbContextOptions<SchoolDb> options) : DbContext(options) { public DbSet<ContentItem> Content => Set<ContentItem>(); protected override void OnModelCreating(ModelBuilder b) { b.Entity<ContentItem>().ToTable("SiteContent"); b.Entity<ContentItem>().HasIndex(x=>x.Type); } }
